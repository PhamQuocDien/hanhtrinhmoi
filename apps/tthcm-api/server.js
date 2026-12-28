'use strict';
// LearnHub shared identity integration — deploy marker.
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoClient, ObjectId } = require('mongodb');
const crypto = require('crypto');

const app = express();
// Render terminates TLS and forwards one trusted proxy hop.
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const DB_NAME = process.env.DB_NAME || 'tthcm_hcmute';
const LEARNHUB_INTERNAL_SECRET = process.env.LEARNHUB_INTERNAL_SECRET || '';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://tthcm-hcmute-6-chuong.onrender.com';

if (!MONGODB_URI || !JWT_SECRET) {
  console.error('Missing required environment variables: MONGODB_URI / JWT_SECRET');
  process.exit(1);
}

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin(origin, cb) {
    if (!origin || origin === ALLOWED_ORIGIN) return cb(null, true);
    return cb(new Error('Origin is not allowed'));
  },
  methods: ['GET', 'POST', 'PUT', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 180, standardHeaders: true, legacyHeaders: false, skip: req => req.path === '/health' }));

const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 12000 });
let users, progress;
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: true, legacyHeaders: false });

function issueToken(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '14d' });
}
function safeUser(user) {
  return {
    id: user._id.toString(), name: user.name, email: user.email,
    subscription: user.subscription || { plan: 'free', status: 'active' }
  };
}
function userIdForEmail(email) {
  // Deterministic ObjectId: the built-in _id unique index enforces one account per normalized email
  // without requiring the application DB user to have createIndex privileges.
  return new ObjectId(crypto.createHash('sha256').update(email).digest().subarray(0, 12));
}
function auth(req, res, next) {
  const raw = req.headers.authorization || '';
  const token = raw.startsWith('Bearer ') ? raw.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Vui lòng đăng nhập để đồng bộ tiến trình.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (!ObjectId.isValid(payload.sub)) return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });
    req.userId = new ObjectId(payload.sub);
    next();
  } catch {
    return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
  }
}
function uniqIds(value) {
  return [...new Set((Array.isArray(value) ? value : []).filter(x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(x)))].slice(0, 1000);
}
function cleanState(body = {}) {
  const sourceStats = body.questionStats && typeof body.questionStats === 'object' ? body.questionStats : {};
  const questionStats = {};
  for (const [id, s] of Object.entries(sourceStats)) {
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || !s || typeof s !== 'object') continue;
    questionStats[id] = {
      attempts: Math.max(0, Math.min(100000, Number(s.attempts) || 0)),
      correctCount: Math.max(0, Math.min(100000, Number(s.correctCount) || 0)),
      wrongCount: Math.max(0, Math.min(100000, Number(s.wrongCount) || 0)),
      streak: Math.max(0, Math.min(1000, Number(s.streak) || 0)),
      lastResult: s.lastResult === 'correct' ? 'correct' : s.lastResult === 'wrong' ? 'wrong' : null,
      lastAnsweredAt: typeof s.lastAnsweredAt === 'string' ? s.lastAnsweredAt : null
    };
  }
  return {
    attemptedIds: uniqIds(body.attemptedIds),
    questionStats,
    progress: body.progress && typeof body.progress === 'object' ? body.progress : {},
    practiceStats: body.practiceStats && typeof body.practiceStats === 'object' ? body.practiceStats : {},
    wrongIds: uniqIds(body.wrongIds),
    attempts: Array.isArray(body.attempts) ? body.attempts.slice(0, 100) : []
  };
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'tthcm-hcmute-api', database: DB_NAME }));
app.post('/api/internal/learnhub/account', authLimiter, async (req, res, next) => {
  try {
    const supplied = req.headers['x-learnhub-internal'] || '';
    const expected = LEARNHUB_INTERNAL_SECRET;
    if (!expected || typeof supplied !== 'string') return res.status(503).json({ error: 'LearnHub internal integration is not configured.' });
    const a = Buffer.from(supplied), b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Unauthorized internal request.' });

    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || req.body?.displayName || '').trim().slice(0, 80);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const createIfMissing = req.body?.createIfMissing === true;
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 160) {
      return res.status(400).json({ error: 'Email không hợp lệ.' });
    }
    if (password.length < 8 || password.length > 100) {
      return res.status(400).json({ error: 'Mật khẩu phải từ 8 đến 100 ký tự.' });
    }
    const userId = userIdForEmail(email);
    let user = await users.findOne({ _id: userId, email });
    if (user) {
      if (!(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ error: 'Mật khẩu tài khoản TTHCM không khớp. Hãy kiểm tra tài khoản hiện có.' });
      }
      if (name.length >= 2 && name !== user.name) {
        await users.updateOne({ _id: userId }, { $set: { name } });
        user.name = name;
      }
      await progress.updateOne(
        { _id: userId },
        { $setOnInsert: { _id: userId, userId, ...cleanState(), updatedAt: new Date() } },
        { upsert: true }
      );
      return res.json({ token: issueToken(user), user: safeUser(user), created: false });
    }
    if (!createIfMissing) return res.status(404).json({ error: 'Tài khoản TTHCM chưa tồn tại.' });
    if (name.length < 2) return res.status(400).json({ error: 'Họ tên cần ít nhất 2 ký tự.' });
    const passwordHash = await bcrypt.hash(password, 12);
    user = {
      _id: userId, name, email, passwordHash,
      subscription: { plan: 'free', status: 'active' },
      createdAt: new Date()
    };
    const result = await users.updateOne({ _id: userId }, { $setOnInsert: user }, { upsert: true });
    if (!result.upsertedCount) return res.status(409).json({ error: 'Email này vừa được đăng ký ở TTHCM. Hãy đăng nhập lại.' });
    await progress.updateOne(
      { _id: userId },
      { $setOnInsert: { _id: userId, userId, ...cleanState(), updatedAt: new Date() } },
      { upsert: true }
    );
    return res.status(201).json({ token: issueToken(user), user: safeUser(user), created: true });
  } catch (error) { next(error); }
});

app.post('/api/internal/learnhub/subscription', async (req, res, next) => {
  try {
    const supplied = req.headers['x-learnhub-internal'] || '';
    const expected = LEARNHUB_INTERNAL_SECRET;
    if (!expected || typeof supplied !== 'string') return res.status(503).json({ error: 'LearnHub internal integration is not configured.' });
    const a = Buffer.from(supplied), b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Unauthorized internal request.' });

    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Email không hợp lệ.' });
    const userId = userIdForEmail(email);
    const subscription = {
      plan: req.body?.plan === 'pro' ? 'pro' : 'free',
      status: req.body?.status === 'active' ? 'active' : 'inactive',
      expiresAt: req.body?.expiresAt ? new Date(req.body.expiresAt) : null,
      source: String(req.body?.source || 'learnhub').slice(0, 40),
      updatedAt: new Date()
    };
    if (subscription.expiresAt && Number.isNaN(subscription.expiresAt.getTime())) {
      return res.status(400).json({ error: 'Ngày hết hạn gói không hợp lệ.' });
    }
    const result = await users.updateOne(
      { _id: userId, email },
      { $set: { subscription } }
    );
    if (!result.matchedCount) return res.status(404).json({ error: 'Chưa tìm thấy tài khoản TTHCM để đồng bộ gói.' });
    return res.json({ synced: true, subscription });
  } catch (error) { next(error); }
});

app.post('/api/register', authLimiter, async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim().slice(0, 80);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (name.length < 2) return res.status(400).json({ error: 'Họ tên cần ít nhất 2 ký tự.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) return res.status(400).json({ error: 'Email không hợp lệ.' });
    if (password.length < 8 || password.length > 100) return res.status(400).json({ error: 'Mật khẩu phải từ 8 đến 100 ký tự.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const userId = userIdForEmail(email);
    const user = { _id: userId, name, email, passwordHash, createdAt: new Date() };
    let created;
    try {
      created = await users.updateOne({ _id: userId }, { $setOnInsert: user }, { upsert: true });
    } catch (e) {
      if (e.code === 11000) return res.status(409).json({ error: 'Email này đã được đăng ký.' });
      throw e;
    }
    if (!created.upsertedCount) return res.status(409).json({ error: 'Email này đã được đăng ký.' });
    await progress.updateOne(
      { _id: userId },
      { $setOnInsert: { _id: userId, userId, ...cleanState(), updatedAt: new Date() } },
      { upsert: true }
    );
    return res.status(201).json({ token: issueToken(user), user: safeUser(user) });
  } catch (e) { next(e); }
});
app.post('/api/login', authLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const user = await users.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng.' });
    return res.json({ token: issueToken(user), user: safeUser(user) });
  } catch (e) { next(e); }
});
app.get('/api/progress', auth, async (req, res, next) => {
  try {
    const doc = await progress.findOne({ _id: req.userId });
    return res.json(doc ? cleanState(doc) : cleanState());
  } catch (e) { next(e); }
});
app.put('/api/progress', auth, async (req, res, next) => {
  try {
    const state = cleanState(req.body || {});
    await progress.updateOne(
      { _id: req.userId },
      { $set: { ...state, _id: req.userId, userId: req.userId, updatedAt: new Date() } },
      { upsert: true }
    );
    return res.json({ ok: true, attemptedCount: state.attemptedIds.length });
  } catch (e) { next(e); }
});
app.use((err, _req, res, _next) => {
  console.error(err?.message || err);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Máy chủ gặp lỗi. Dữ liệu đang lưu cục bộ và sẽ đồng bộ lại khi kết nối được.' });
});

async function main() {
  await client.connect();
  const db = client.db(DB_NAME);
  users = db.collection('users');
  progress = db.collection('progress');
  // Unique indexes are provisioned in Atlas by the project owner.
  // The application DB user has readWrite access and must not run createIndex.
  app.listen(PORT, '0.0.0.0', () => console.log('TTHCM API listening on ' + PORT));
}
main().catch(err => { console.error('Startup failed:', err); process.exit(1); });

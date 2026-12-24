'use strict';
const express = require('express');
const crypto = require('node:crypto');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');
const Subscription = require('../models/Subscription');
const Certificate = require('../models/Certificate');
const CareerEnrollment = require('../models/CareerEnrollment');
const CareerAssessmentSession = require('../models/CareerAssessmentSession');
const User = require('../models/User');
const { requireLearner, requireAdmin } = require('../middleware/security');
const { recordActivity } = require('../services/activity-log');
const { PLANS, planById, getSubscriptionForUser, publicSubscription } = require('../services/subscription.service');
const { runCode } = require('../services/code-runner.service');
const catalog = require('../../../../content/career-paths/catalog');

const router = express.Router();
const planRequestLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 4, standardHeaders: 'draft-7', legacyHeaders: false });
const workspaceCodeLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 12, standardHeaders: 'draft-7', legacyHeaders: false });

router.get('/plans', (_req, res) => {
  res.json({ plans: PLANS.map(({ id, name, priceLabel, billingLabel, description, features, entitlements }) => ({ id, name, priceLabel, billingLabel, description, features, entitlements })) });
});

router.get('/subscription', requireLearner, async (req, res, next) => {
  try {
    const subscription = await getSubscriptionForUser(req.session.user.id);
    res.json({ subscription: publicSubscription(subscription) });
  } catch (error) { next(error); }
});

router.post('/subscription/request', requireLearner, planRequestLimiter, async (req, res, next) => {
  try {
    const requestedPlan = String(req.body.planId || '').toLowerCase();
    if (!['go', 'pro'].includes(requestedPlan)) return res.status(400).json({ error: 'Gói đăng ký không hợp lệ.' });
    const subscription = await getSubscriptionForUser(req.session.user.id);
    const rank = { free: 0, go: 1, pro: 2 };
    if (rank[requestedPlan] <= rank[subscription.plan]) return res.status(409).json({ error: 'Gói hiện tại của bạn đã bằng hoặc cao hơn gói được chọn.' });
    if (subscription.requestStatus === 'pending') return res.status(409).json({ error: 'Bạn đã có yêu cầu nâng cấp đang chờ xử lý.' });
    subscription.requestedPlan = requestedPlan;
    subscription.requestStatus = 'pending';
    subscription.requestNote = String(req.body.note || '').trim().slice(0, 500);
    subscription.requestedAt = new Date();
    subscription.reviewedAt = null;
    subscription.reviewedBy = '';
    subscription.paymentReference = '';
    await subscription.save();
    await recordActivity(req, { action: 'subscription.request', targetType: 'subscription', targetId: subscription._id.toString(), targetName: planById(requestedPlan).name, description: 'Người học gửi yêu cầu nâng cấp gói; chưa phát sinh thanh toán tự động.', metadata: { plan: requestedPlan } });
    res.status(201).json({
      message: 'Đã ghi nhận yêu cầu. Gói sẽ chỉ được kích hoạt sau khi bộ phận quản trị xác minh thanh toán và phê duyệt.',
      subscription: publicSubscription(subscription)
    });
  } catch (error) { next(error); }
});

router.get('/admin/subscription-requests', requireAdmin, async (_req, res, next) => {
  try {
    const rows = await Subscription.find({ requestStatus: 'pending' }).sort({ requestedAt: 1 }).limit(100)
      .populate('user', 'fullName email role').lean();
    res.json({ requests: rows.map((item) => ({
      id: String(item._id), user: item.user ? { fullName: item.user.fullName, email: item.user.email, role: item.user.role } : null,
      currentPlan: item.plan, requestedPlan: item.requestedPlan, requestedAt: item.requestedAt, note: item.requestNote
    })) });
  } catch (error) { next(error); }
});

router.post('/admin/subscription-requests/:id/reject', requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Mã yêu cầu không hợp lệ.' });
    const subscription = await Subscription.findOne({ _id: req.params.id, requestStatus: 'pending' });
    if (!subscription) return res.status(404).json({ error: 'Không tìm thấy yêu cầu nâng cấp đang chờ.' });
    subscription.requestStatus = 'rejected';
    subscription.reviewedAt = new Date();
    subscription.reviewedBy = String(req.session.user.id || 'admin').slice(0, 120);
    subscription.requestNote = (subscription.requestNote ? subscription.requestNote + '\n' : '') + 'Quản trị viên từ chối: ' + String(req.body.reason || 'Chưa đáp ứng điều kiện xác minh.').trim().slice(0, 300);
    await subscription.save();
    res.json({ message: 'Đã từ chối yêu cầu nâng cấp.', subscription: publicSubscription(subscription) });
  } catch (error) { next(error); }
});

router.post('/admin/subscription-requests/:id/approve', requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Mã yêu cầu không hợp lệ.' });
    const paymentReference = String(req.body.paymentReference || '').trim().slice(0, 180);
    if (!paymentReference) return res.status(400).json({ error: 'Cần nhập mã tham chiếu thanh toán đã xác minh trước khi kích hoạt gói trả phí.' });
    const subscription = await Subscription.findOne({ _id: req.params.id, requestStatus: 'pending', requestedPlan: { $in: ['go', 'pro'] } });
    if (!subscription) return res.status(404).json({ error: 'Không tìm thấy yêu cầu nâng cấp đang chờ.' });
    const startsAt = new Date();
    subscription.plan = subscription.requestedPlan;
    subscription.status = 'active';
    subscription.startsAt = startsAt;
    subscription.expiresAt = new Date(startsAt.getTime() + 30 * 24 * 60 * 60 * 1000);
    subscription.requestStatus = 'approved';
    subscription.reviewedAt = startsAt;
    subscription.reviewedBy = String(req.session.user.id || 'admin').slice(0, 120);
    subscription.paymentReference = paymentReference;
    await subscription.save();
    res.json({ message: 'Đã kích hoạt gói sau khi xác minh thủ công.', subscription: publicSubscription(subscription) });
  } catch (error) { next(error); }
});

async function certificateEligibility(userId, courseId) {
  const course = catalog.getCourse(courseId);
  if (!course) return { course: null, eligible: false, reason: 'course_not_found' };
  const enrollment = await CareerEnrollment.findOne({ user: userId, courseId: course.id }).lean();
  const completed = new Set(enrollment?.completedLessonIds || []);
  const lessonsComplete = course.lessons.length > 0 && course.lessons.every((lesson) => completed.has(lesson.id));
  const finalAssessment = await CareerAssessmentSession.findOne({
    user: userId, courseId: course.id, scopeType: 'final', status: 'submitted', passed: true
  }).sort({ submittedAt: -1 }).select('score autoGradedScore submittedAt').lean();
  const certificate = await Certificate.findOne({ user: userId, courseId: course.id }).lean();
  return {
    course, certificate, finalAssessment, lessonsComplete,
    eligible: Boolean(lessonsComplete && finalAssessment),
    reason: !enrollment ? 'not_enrolled' : !lessonsComplete ? 'lessons_incomplete' : !finalAssessment ? 'final_assessment_required' : 'eligible'
  };
}

function publicCertificate(item) {
  return {
    certificateId: item.certificateId, learnerName: item.learnerName, courseId: item.courseId,
    courseTitle: item.courseTitle, skills: item.skills || [], score: item.score,
    issuer: 'Hành Trình Mới · Chứng chỉ kỹ năng nội bộ',
    issuedAt: item.issuedAt,
    verifyPath: '/certificate.html?id=' + encodeURIComponent(item.certificateId),
    verificationApi: '/api/platform/certificates/verify/' + encodeURIComponent(item.certificateId)
  };
}

router.get('/certificates', requireLearner, async (req, res, next) => {
  try {
    const rows = await Certificate.find({ user: req.session.user.id }).sort({ issuedAt: -1 }).lean();
    res.json({ certificates: rows.map(publicCertificate) });
  } catch (error) { next(error); }
});

router.get('/certificates/course/:courseId', requireLearner, async (req, res, next) => {
  try {
    const result = await certificateEligibility(req.session.user.id, req.params.courseId);
    if (!result.course) return res.status(404).json({ error: 'Không tìm thấy khóa học.' });
    res.json({
      eligible: result.eligible, reason: result.reason,
      lessonsComplete: result.lessonsComplete,
      finalPassed: Boolean(result.finalAssessment),
      score: result.finalAssessment ? (result.finalAssessment.score ?? result.finalAssessment.autoGradedScore) : null,
      certificate: result.certificate ? publicCertificate(result.certificate) : null
    });
  } catch (error) { next(error); }
});

router.post('/certificates/course/:courseId/issue', requireLearner, async (req, res, next) => {
  try {
    const userId = req.session.user.id;
    const result = await certificateEligibility(userId, req.params.courseId);
    if (!result.course) return res.status(404).json({ error: 'Không tìm thấy khóa học.' });
    if (result.certificate) return res.json({ message: 'Chứng chỉ đã được cấp trước đó.', certificate: publicCertificate(result.certificate) });
    if (!result.eligible) return res.status(409).json({ error: 'Chưa đủ điều kiện. Hãy hoàn thành toàn bộ bài học và vượt qua bài kiểm tra cuối khóa đã được chấm.' });
    const subscription = await getSubscriptionForUser(userId);
    const plan = planById(subscription.plan);
    const issuedCount = await Certificate.countDocuments({ user: userId });
    if (issuedCount >= plan.entitlements.certificates) return res.status(403).json({ error: 'Gói ' + plan.name + ' đã dùng hết hạn mức ' + plan.entitlements.certificates + ' chứng chỉ. Hãy nâng cấp gói để tiếp tục.' });
    const learner = await User.findById(userId).select('fullName').lean();
    if (!learner) return res.status(404).json({ error: 'Không tìm thấy tài khoản người học.' });
    const certificateId = 'HTM-IT-' + new Date().getFullYear() + '-' + crypto.randomBytes(5).toString('hex').toUpperCase();
    const sourceScore = result.finalAssessment.score ?? result.finalAssessment.autoGradedScore ?? 0;
    const credentialHash = crypto.createHash('sha256').update(certificateId + ':' + userId + ':' + result.course.id + ':' + result.finalAssessment.submittedAt).digest('hex');
    const certificate = await Certificate.create({
      certificateId, user: userId, learnerName: learner.fullName, courseId: result.course.id,
      courseTitle: result.course.title, skills: result.course.skills || [], score: sourceScore, credentialHash
    });
    await recordActivity(req, { action: 'certificate.issued', targetType: 'certificate', targetId: certificateId, targetName: result.course.title, description: 'Cấp chứng chỉ kỹ năng CNTT sau khi hoàn thành khóa và vượt bài kiểm tra cuối khóa.', metadata: { courseId: result.course.id, score: sourceScore } });
    res.status(201).json({ message: 'Đã cấp chứng chỉ kỹ năng.', certificate: publicCertificate(certificate) });
  } catch (error) { next(error); }
});

router.get('/certificates/verify/:certificateId', async (req, res, next) => {
  try {
    const item = await Certificate.findOne({ certificateId: String(req.params.certificateId || '').slice(0, 80) }).lean();
    if (!item) return res.status(404).json({ valid: false, error: 'Không tìm thấy chứng chỉ.' });
    res.json({ valid: true, certificate: publicCertificate(item) });
  } catch (error) { next(error); }
});

router.post('/code/run', workspaceCodeLimiter, requireLearner, async (req, res, next) => {
  try {
    const language = String(req.body.language || '').toLowerCase();
    if (!['assembly', 'cpp'].includes(language)) return res.status(400).json({ error: 'Linux Workspace hiện chỉ hỗ trợ Assembly NASM và C++.' });
    const result = await runCode({ language, sourceCode: req.body.sourceCode, stdin: req.body.stdin || '' });
    await recordActivity(req, { action: 'platform.workspace.code.run', targetType: 'code-workspace', targetId: language, targetName: language === 'assembly' ? 'Linux Assembly Lab' : 'C++ Workspace', description: 'Chạy code trong sandbox giới hạn tài nguyên.', metadata: { language, status: result.status, statusId: result.statusId, time: result.time } });
    res.json(result);
  } catch (error) {
    if (/trình chạy|ngôn ngữ|mã nguồn|dữ liệu đầu vào|CODE_RUNNER|fetch failed|ENOTFOUND|ECONNRESET|ETIMEDOUT|AbortError/i.test(error.message || error.code || '')) return res.status(503).json({ error: 'Trình chạy code tạm thời không khả dụng hoặc Judge0 chưa bật Assembly NASM. Hãy thử C++ hoặc kiểm tra cấu hình executor.' });
    next(error);
  }
});

module.exports = router;

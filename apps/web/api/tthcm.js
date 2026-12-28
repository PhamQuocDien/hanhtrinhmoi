'use strict';
const UPSTREAM = 'https://tthcm-hcmute-api.onrender.com';
const ALLOWED_ORIGIN = 'https://tthcm-hcmute-6-chuong.onrender.com';

module.exports = async function handler(req, res) {
  try {
    const rawPath = req.query && req.query.path;
    if (typeof rawPath !== 'string' || !rawPath.startsWith('/api/')) {
      return res.status(400).json({ error: 'Đường dẫn API TTHCM không hợp lệ.' });
    }
    const target = new URL(rawPath, UPSTREAM);
    if (target.origin !== UPSTREAM) return res.status(400).json({ error: 'Đường dẫn API TTHCM không hợp lệ.' });
    const headers = new Headers();
    for (const name of ['accept', 'content-type', 'authorization']) {
      const value = req.headers[name];
      if (value) headers.set(name, value);
    }
    headers.set('origin', ALLOWED_ORIGIN);
    const method = String(req.method || 'GET').toUpperCase();
    const init = { method, headers, redirect: 'manual' };
    if (!['GET', 'HEAD'].includes(method) && req.body !== undefined) {
      init.body = Buffer.isBuffer(req.body) || typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }
    const upstream = await fetch(target, init);
    const contentType = upstream.headers.get('content-type');
    if (contentType) res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.status(upstream.status);
    if (method === 'HEAD' || upstream.status === 204) return res.end();
    return res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('TTHCM proxy failed:', error && error.message ? error.message : error);
    return res.status(502).json({ error: 'Không thể kết nối máy chủ học phần TTHCM.' });
  }
};
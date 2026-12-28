'use strict';
const UPSTREAM = 'https://cnxhkh-ute-v4.onrender.com';

module.exports = async function handler(req, res) {
  try {
    const rawPath = req.query && req.query.path;
    if (typeof rawPath !== 'string' || !rawPath.startsWith('/api/')) {
      return res.status(400).json({ error: 'Đường dẫn API CNXHKH không hợp lệ.' });
    }
    const target = new URL(rawPath, UPSTREAM);
    if (target.origin !== UPSTREAM) return res.status(400).json({ error: 'Đường dẫn API CNXHKH không hợp lệ.' });
    const headers = new Headers();
    for (const name of ['accept', 'content-type', 'authorization']) {
      const value = req.headers[name];
      if (value) headers.set(name, value);
    }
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
    console.error('CNXHKH API proxy failed:', error && error.message ? error.message : error);
    return res.status(502).json({ error: 'Không thể kết nối máy chủ học phần CNXHKH.' });
  }
};
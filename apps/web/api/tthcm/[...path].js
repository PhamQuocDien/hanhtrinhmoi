'use strict';

const UPSTREAM = 'https://tthcm-hcmute-api.onrender.com';
const ALLOWED_ORIGIN = 'https://tthcm-hcmute-6-chuong.onrender.com';

function pathParts(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value) return value.split('/');
  return [];
}

module.exports = async function handler(req, res) {
  try {
    const parts = pathParts(req.query && req.query.path);
    const pathname = '/' + parts.map((part) => encodeURIComponent(String(part))).join('/');
    const queryIndex = String(req.url || '').indexOf('?');
    const query = queryIndex >= 0 ? String(req.url).slice(queryIndex) : '';
    const headers = new Headers();
    for (const name of ['accept', 'content-type', 'authorization']) {
      const value = req.headers[name];
      if (value) headers.set(name, value);
    }
    // The original TTHCM API permits its existing Render frontend origin.
    // This server-side proxy keeps the browser request same-origin on LearnHub.
    headers.set('origin', ALLOWED_ORIGIN);

    const method = String(req.method || 'GET').toUpperCase();
    const init = { method, headers, redirect: 'manual' };
    if (!['GET', 'HEAD'].includes(method) && req.body !== undefined) {
      init.body = Buffer.isBuffer(req.body) || typeof req.body === 'string'
        ? req.body
        : JSON.stringify(req.body);
    }

    const upstream = await fetch(UPSTREAM + pathname + query, init);
    const contentType = upstream.headers.get('content-type');
    const cacheControl = upstream.headers.get('cache-control');
    if (contentType) res.setHeader('Content-Type', contentType);
    if (cacheControl) res.setHeader('Cache-Control', cacheControl);
    res.setHeader('Cache-Control', 'no-store');
    res.status(upstream.status);
    if (method === 'HEAD' || upstream.status === 204) return res.end();
    return res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('TTHCM proxy failed:', error && error.message ? error.message : error);
    return res.status(502).json({ error: 'Không thể kết nối máy chủ học phần TTHCM.' });
  }
};
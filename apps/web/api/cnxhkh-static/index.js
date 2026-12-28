'use strict';
const UPSTREAM = 'https://cnxhkh-ute-v4.onrender.com';

function rewriteHtml(input) {
  let html = input.replace(/((?:src|href|action)\s*=\s*["'])\/(?!\/|api\/)([^"']*)(["'])/gi,
    '$1/learnhub/cnxhkh/$2$3');
  html = html.replace(/url\(\s*(["']?)\/(?!\/|api\/)([^)'"]+)\1\s*\)/gi,
    'url($1/learnhub/cnxhkh/$2$1)');
  if (!/<base\b/i.test(html)) {
    html = html.replace(/(<head\b[^>]*>)/i, '$1<base href="/learnhub/cnxhkh/">');
  }
  return html;
}
function rewriteCloudClient(input) {
  const marker = 'response = await fetch(url, { ...options, headers });';
  const replacement = "const proxyUrl = typeof url === 'string' && url.startsWith('/api/') ? '/api/cnxhkh?path=' + encodeURIComponent(url) : url;\n      response = await fetch(proxyUrl, { ...options, headers });";
  if (!input.includes(marker)) throw new Error('Không nhận diện được phiên bản cloud-client.js của CNXHKH.');
  return input.replace(marker, replacement);
}

module.exports = async function handler(req, res) {
  try {
    const rawPath = req.query && req.query.path;
    const pathname = typeof rawPath === 'string' && rawPath.startsWith('/') ? rawPath : '/';
    const target = new URL(pathname, UPSTREAM);
    if (target.origin !== UPSTREAM) return res.status(400).send('Đường dẫn tài nguyên không hợp lệ.');
    const upstream = await fetch(target, {
      method: req.method || 'GET',
      headers: { accept: req.headers.accept || '*/*' },
      redirect: 'manual'
    });
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.status(upstream.status);
    if (String(req.method).toUpperCase() === 'HEAD' || upstream.status === 204) return res.end();
    let body = Buffer.from(await upstream.arrayBuffer());
    if (/text\/html/i.test(contentType)) body = Buffer.from(rewriteHtml(body.toString('utf8')), 'utf8');
    if (/javascript/i.test(contentType) && /cloud-client\.js$/i.test(target.pathname)) {
      body = Buffer.from(rewriteCloudClient(body.toString('utf8')), 'utf8');
    }
    return res.send(body);
  } catch (error) {
    console.error('CNXHKH static proxy failed:', error && error.message ? error.message : error);
    return res.status(502).send('Không thể tải nội dung học phần CNXHKH.');
  }
};
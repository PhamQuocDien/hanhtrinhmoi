'use strict';

const UPSTREAM = 'https://cnxhkh-ute-v4.onrender.com';

function pathParts(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value) return value.split('/');
  return [];
}

function rewriteHtml(input) {
  let html = input;
  if (!/<base\b/i.test(html)) {
    html = html.replace(/(<head\b[^>]*>)/i, '$1<base href="/learnhub/cnxhkh/">');
  }
  return html.replace(/((?:src|href|action)\s*=\s*["'])\/(?!\/|api\/)([^"']*)(["'])/gi,
    '$1/learnhub/cnxhkh/$2$3');
}

function rewriteCloudClient(input) {
  const marker = 'response = await fetch(url, { ...options, headers });';
  const replacement = "const proxyUrl = typeof url === 'string' && url.startsWith('/api/') ? '/api/cnxhkh' + url : url;\n      response = await fetch(proxyUrl, { ...options, headers });";
  if (!input.includes(marker)) throw new Error('Không nhận diện được phiên bản cloud-client.js của CNXHKH.');
  return input.replace(marker, replacement);
}

module.exports = async function handler(req, res) {
  try {
    const parts = pathParts(req.query && req.query.path);
    const pathname = '/' + parts.map((part) => encodeURIComponent(String(part))).join('/');
    const queryIndex = String(req.url || '').indexOf('?');
    const query = queryIndex >= 0 ? String(req.url).slice(queryIndex) : '';
    const upstream = await fetch(UPSTREAM + pathname + query, {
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
    if (/javascript/i.test(contentType)) {
      const script = body.toString('utf8');
      if (script.includes('response = await fetch(url, { ...options, headers });')) {
        body = Buffer.from(rewriteCloudClient(script), 'utf8');
      }
    }
    return res.send(body);
  } catch (error) {
    console.error('CNXHKH static proxy failed:', error && error.message ? error.message : error);
    return res.status(502).send('Không thể tải tài nguyên học phần CNXHKH.');
  }
};
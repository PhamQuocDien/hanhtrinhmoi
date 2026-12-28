'use strict';

const UPSTREAM = 'https://cnxhkh-ute-v4.onrender.com';

async function serve(req, res, pathname) {
  try {
    const queryIndex = String(req.url || '').indexOf('?');
    const query = queryIndex >= 0 ? String(req.url).slice(queryIndex) : '';
    const upstream = await fetch(UPSTREAM + pathname + query, {
      method: req.method || 'GET',
      headers: { accept: req.headers.accept || '*/*' },
      redirect: 'manual'
    });
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    if (/text\/html|javascript|css/i.test(contentType)) res.setHeader('Cache-Control', 'no-store');
    res.status(upstream.status);
    if (String(req.method).toUpperCase() === 'HEAD' || upstream.status === 204) return res.end();

    let body = Buffer.from(await upstream.arrayBuffer());
    if (/text\/html/i.test(contentType)) {
      let html = body.toString('utf8');
      html = html.replace(/(<head\\b[^>]*>)/i, '$1<base href="/learnhub/cnxhkh/">');
      html = html.replace(/((?:src|href|action)\\s*=\\s*["'])\\/(?!\\/|api\\/)([^"']*)(["'])/gi,
        '$1/learnhub/cnxhkh/$2$3');
      body = Buffer.from(html, 'utf8');
    }
    if (/javascript/i.test(contentType) && /cloud-client\\.js$/i.test(pathname)) {
      let script = body.toString('utf8');
      const marker = 'response = await fetch(url, { ...options, headers });';
      const replacement = "const proxyUrl = typeof url === 'string' && url.startsWith('/api/') ? '/api/cnxhkh' + url : url;\\n      response = await fetch(proxyUrl, { ...options, headers });";
      script = script.replace(marker, replacement);
      body = Buffer.from(script, 'utf8');
    }
    return res.send(body);
  } catch (error) {
    console.error('CNXHKH static proxy failed:', error && error.message ? error.message : error);
    return res.status(502).send('Không thể tải nội dung học phần CNXHKH.');
  }
}

module.exports = async function handler(req, res) {
  return serve(req, res, '/');
};
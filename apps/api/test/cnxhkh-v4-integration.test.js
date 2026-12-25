'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { getCnxhkhV4Asset, getCnxhkhV4Status, EXPECTED_SHA256 } = require('../src/services/cnxhkh-v4-assets');

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('CNXHKH UTE V4 archive is complete and both original files match their SHA-256 manifest', () => {
  const status = getCnxhkhV4Status();
  assert.equal(status.available, true);
  assert.equal(status.verified, true);
  assert.equal(status.source, 'CNXHKH UTE Offline V4');
  assert.equal(status.assets['index.html'].sha256, EXPECTED_SHA256['index.html']);
  assert.equal(status.assets['questions.js'].sha256, EXPECTED_SHA256['questions.js']);
  assert.ok(getCnxhkhV4Asset('index.html').length > 0);
  assert.ok(getCnxhkhV4Asset('questions.js').length > 0);
  assert.equal(getCnxhkhV4Asset('../package.json'), null);
});

test('CNXHKH V4 has a dedicated visible entry from both the UTE subject card and roadmap dialog', () => {
  const html = read('apps/web/career.html');
  const js = read('apps/web/src/js/career.js');
  assert.match(js, /item\.id === 'scientific-socialism'/);
  assert.match(js, /href="\/cnxhkh-v4\.html"/);
  assert.match(js, /Mở bộ luyện tập Offline V4/);
  assert.match(html, /id="uteSubjectDirectory"/);
});

test('dedicated V4 page checks integrity before showing the original offline package', () => {
  const html = read('apps/web/cnxhkh-v4.html');
  const js = read('apps/web/src/js/cnxhkh-v4.js');
  const route = read('apps/api/src/routes/career.routes.js');
  assert.match(html, /id="cnxhkhV4Frame"/);
  assert.match(html, /src="\/src\/js\/cnxhkh-v4\.js/);
  assert.match(js, /\/api\/career\/cnxhkh-v4\/status/);
  assert.match(js, /frame\.src = assetUrl/);
  assert.match(route, /router\.get\('\/cnxhkh-v4\/status'/);
  assert.match(route, /router\.get\('\/cnxhkh-v4\/:asset'/);
});

test('UTE roadmap dialog has a readable sticky layout and responsive sizing', () => {
  const css = read('apps/web/src/css/core-ui.css');
  assert.match(css, /\.ute-roadmap-dialog\[open\]\{display:flex;flex-direction:column\}/);
  assert.match(css, /\.ute-roadmap-dialog-content\{\s*flex:1 1 auto;min-height:0;max-height:none;overflow:auto/);
  assert.match(css, /\.ute-v4-featured-entry/);
  assert.match(css, /@media\(max-width:760px\)/);
});

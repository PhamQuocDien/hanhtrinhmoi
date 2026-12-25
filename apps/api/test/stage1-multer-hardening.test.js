'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('Multer is pinned to the current release with the upload DoS fixes', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies.multer, '2.5.0');
});

test('DOCX import accepts exactly one bounded file and no extra multipart form fields', () => {
  const routes = read('apps/api/src/routes/admin.routes.js');
  const client = read('apps/web/src/js/admin.js');

  assert.match(routes, /multer\(\{\s*storage:\s*multer\.memoryStorage\(\)/);
  assert.match(routes, /fileSize:\s*10\s*\*\s*1024\s*\*\s*1024/);
  assert.match(routes, /files:\s*1/);
  assert.match(routes, /fields:\s*0/);
  assert.match(routes, /parts:\s*1/);
  assert.match(routes, /fieldNameSize:\s*100/);
  assert.match(routes, /fieldNestingDepth:\s*1/);
  assert.match(routes, /fieldArrayIndexLimit:\s*10/);
  assert.match(routes, /headerPairs:\s*100/);
  assert.match(routes, /upload\.single\('file'\)/);

  assert.match(client, /form\.append\('file',\s*file\)/);
  assert.doesNotMatch(client, /form\.append\('(?!file')[^']+'/);
});

test('DOCX upload file type validation uses the expected synchronous fileFilter', () => {
  const routes = read('apps/api/src/routes/admin.routes.js');
  assert.match(routes, /fileFilter\(_req,\s*file,\s*callback\)/);
  assert.match(routes, /callback\(null,\s*true\)/);
  assert.match(routes, /Chỉ hỗ trợ file Word \.docx/);
  assert.doesNotMatch(routes, /async\s+fileFilter/);
});

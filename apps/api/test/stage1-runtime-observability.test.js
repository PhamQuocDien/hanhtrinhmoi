'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const release = require('../src/config/release');
const { createRequestLogger, routeLabel } = require('../src/middleware/request-logging');

const root = path.resolve(__dirname, '../../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('release version comes from package.json and deployment commit is safe', () => {
  const metadata = JSON.parse(read('package.json'));
  assert.equal(release.version, metadata.version);
  assert.match(release.version, /^\d+\.\d+\.\d+$/);
  assert.ok(release.commit === null || /^[a-f0-9]{12}$/i.test(release.commit));
});

test('request logger sets a request ID and emits structured latency logs without query/body/cookie data', () => {
  const logs = [];
  let tick = 1000000000n;
  const middleware = createRequestLogger({
    logger: (line) => logs.push(JSON.parse(line)),
    createId: () => 'request-id-test',
    clock: () => { tick += 2500000n; return tick; }
  });
  const req = {
    method: 'GET',
    path: '/api/private/user@example.com',
    baseUrl: '/api',
    query: { email: 'user@example.com' },
    body: { password: 'never-log-this' },
    headers: { cookie: 'session-secret' }
  };
  const res = new EventEmitter();
  res.statusCode = 500;
  res.setHeader = (name, value) => { res[name] = value; };
  let nextCalled = false;

  middleware(req, res, () => { nextCalled = true; });
  res.emit('finish');

  assert.equal(nextCalled, true);
  assert.equal(req.requestId, 'request-id-test');
  assert.equal(res['X-Request-Id'], 'request-id-test');
  assert.equal(logs.length, 1);
  assert.equal(logs[0].event, 'http.access');
  assert.equal(logs[0].level, 'error');
  assert.equal(logs[0].route, '/api/*');
  assert.equal(logs[0].statusCode, 500);
  assert.equal(logs[0].durationMs, 2.5);
  assert.doesNotMatch(JSON.stringify(logs[0]), /user@example\.com|password|session-secret/);
});

test('known Express route patterns are logged instead of concrete path parameters', () => {
  assert.equal(routeLabel({
    baseUrl: '/api/learning',
    route: { path: '/lesson/:lessonId' },
    path: '/api/learning/lesson/secret-id'
  }), '/api/learning/lesson/:lessonId');
});

test('health endpoints expose liveness, readiness and canonical release metadata', () => {
  const server = read('apps/api/server.js');
  assert.match(server, /\/api\/health\/live/);
  assert.match(server, /\/api\/health\/ready/);
  assert.match(server, /release\.version/);
  assert.match(server, /release\.commit/);
  assert.match(server, /mongoose\.connection\.readyState/);
  assert.match(server, /createRequestLogger/);
});

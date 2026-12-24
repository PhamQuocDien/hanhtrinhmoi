'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const server = read('apps/api/server.js');
const careerRoutes = read('apps/api/src/routes/career.routes.js');
const platformRoutes = read('apps/api/src/routes/platform.routes.js');
const networkPage = read('apps/web/network-lab.html');
const networkJs = read('apps/web/src/js/network-lab.js');
const linuxPage = read('apps/web/linux-workspace.html');
const linuxJs = read('apps/web/src/js/linux-workspace.js');
const subscriptionModel = read('apps/api/src/models/Subscription.js');
const certificateModel = read('apps/api/src/models/Certificate.js');
const certificatePage = read('apps/web/certificate.html');
const certificateUi = read('apps/web/src/js/certificate.js');

test('platform API is mounted and learner endpoints remain role-protected', () => {
  assert.match(server, /app\.use\('\/api\/platform', platformRoutes\)/);
  assert.match(careerRoutes, /router\.get\('\/recommendations', requireLearner/);
  assert.match(careerRoutes, /CareerEnrollment\.find\(\{ user: userId \}\)/);
  assert.match(careerRoutes, /CareerAssessmentSession\.find\(\{ user: userId/);
  assert.match(careerRoutes, /consumeAiRequest\(req\.session\.user\.id\)/);
});

test('membership requests do not auto-activate a paid tier', () => {
  assert.match(platformRoutes, /requestStatus = 'pending'/);
  assert.match(platformRoutes, /paymentReference/);
  assert.match(platformRoutes, /requireAdmin/);
  assert.match(subscriptionModel, /enum: \['free', 'go', 'pro'\]/);
  assert.match(subscriptionModel, /aiRequestsToday/);
});

test('certificate issue requires all lessons and a passed final assessment', () => {
  assert.match(platformRoutes, /course\.lessons\.every\(\(lesson\) => completed\.has\(lesson\.id\)\)/);
  assert.match(platformRoutes, /scopeType: 'final', status: 'submitted', passed: true/);
  assert.match(platformRoutes, /certificateEligibility/);
  assert.match(platformRoutes, /scopeType === 'module'/);
  assert.match(platformRoutes, /bài kiểm tra cuối chương/);
  assert.match(certificateModel, /certificateId/);
  assert.match(platformRoutes, /certificates\/verify/);
  assert.match(certificatePage, /id="certificateDocument"/);
  assert.match(certificateUi, /window\.print\(\)/);
  assert.match(certificateUi, /api\/platform\/certificates\/verify/);
});

test('Network Lab is explicitly an allowlisted educational simulator rather than real Cisco IOS', () => {
  assert.match(networkPage, /không phải Cisco IOS, Packet Tracer/);
  assert.match(networkPage, /R1/);
  assert.match(networkPage, /R2/);
  assert.match(networkPage, /R3/);
  assert.match(networkJs, /function configCommand/);
  assert.match(networkJs, /show ip interface brief/);
  assert.match(networkJs, /ip route/);
  assert.match(networkJs, /runPing/);
});

test('Linux workspace is an isolated virtual shell and calls the bounded code runner', () => {
  assert.match(linuxPage, /không phải máy ảo Linux đầy đủ/);
  assert.match(linuxPage, /NASM/);
  assert.match(linuxJs, /new Set\(/);
  assert.match(linuxJs, /apiRequest\('\/api\/platform\/code\/run'/);
  assert.match(linuxJs, /runShell/);
  assert.doesNotMatch(linuxJs, /eval\(|new Function\(/);
});

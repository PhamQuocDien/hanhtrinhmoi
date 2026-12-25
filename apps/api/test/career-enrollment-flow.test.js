'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('course enrollment distinguishes sign-in, role restriction and plan quota errors', () => {
  const route = read('apps/api/src/routes/career.routes.js');
  const security = read('apps/api/src/middleware/security.js');
  assert.match(route, /errorCode:\s*'ACTIVE_COURSE_LIMIT_REACHED'/);
  assert.match(route, /maxActiveCourses:\s*plan\.entitlements\.maxActiveCourses/);
  assert.match(route, /createError\?\.code !== 11000/);
  assert.match(security, /errorCode:\s*'LEARNER_ROLE_REQUIRED'/);
  assert.match(security, /errorCode:\s*'AUTH_REQUIRED'/);
});

test('enrollment page redirects only unauthenticated requests to login', () => {
  const career = read('apps/web/src/js/career.js');
  const start = career.indexOf('async function enrollCourse(courseId, triggerButton = null)');
  const end = career.indexOf('\nasync function loadCatalog', start);
  assert.ok(start >= 0 && end > start, 'enrollment handler should exist');
  const handler = career.slice(start, end);
  assert.match(handler, /error\.status === 401/);
  assert.doesNotMatch(handler, /error\.status === 401 \|\| error\.status === 403/);
  assert.match(handler, /ACTIVE_COURSE_LIMIT_REACHED/);
  assert.match(handler, /subscriptionPanel/);
  assert.match(handler, /triggerButton\.disabled = true/);
});

test('learner login safely returns to the selected course and resumes enrollment', () => {
  const login = read('apps/web/src/js/login.js');
  const career = read('apps/web/src/js/career.js');
  assert.match(login, /function getSafeNextPath/);
  assert.match(login, /target\.origin !== window\.location\.origin/);
  assert.match(login, /getPostLoginPath\(data\.user/);
  assert.match(career, /function redirectToCourseLogin\(courseId\)/);
  assert.match(career, /\/career\.html\?enroll=/);
  assert.match(career, /pendingCourseId/);
  assert.match(career, /await enrollCourse\(pendingCourseId\)/);
});

test('API client exposes structured error codes to front-end handlers', () => {
  const api = read('apps/web/src/js/api.js');
  assert.match(api, /this\.code = code/);
  assert.match(api, /data\.errorCode \|\| ''/);
});

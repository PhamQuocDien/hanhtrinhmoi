'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const html = read('apps/web/dashboard.html');
const css = read('apps/web/src/css/dashboard.css');
const js = read('apps/web/src/js/dashboard.js');

test('dashboard uses the redesigned responsive learning workspace', () => {
  assert.match(html, /class="app-header"/);
  assert.match(html, /class="app-nav"/);
  assert.match(html, /product-ui\.css\?v=8\.4\.0/);
  assert.match(html, /dashboard-hero/);
  assert.match(html, /dashboard-stats/);
  assert.match(html, /dashboard-learning-card/);
  assert.match(html, /dashboard-profile-panel/);
  assert.match(html, /dashboard-next-panel/);
  assert.match(html, /dashboard\.css\?v=8\.3\.1/);
  assert.match(css, /@media\(max-width:820px\)/);
  assert.match(css, /@media\(max-width:600px\)/);
});

test('dashboard continues to load real account and survey data without fake progress', () => {
  assert.match(js, /currentUser\(\)/);
  assert.match(js, /apiRequest\('\/api\/survey\/me'\)/);
  assert.match(js, /survey\.completed && survey\.response/);
  assert.match(js, /profileGoal/);
  assert.match(js, /profileTopics/);
  assert.match(js, /renderNextSteps/);
  assert.doesNotMatch(js, /Math\.random|fakeProgress|completionPercent\s*=\s*100/);
});

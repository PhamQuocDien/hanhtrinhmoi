'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

const assignmentsHtml = read('apps/web/assignments.html');
const assignmentsJs = read('apps/web/src/js/assignments.js');
const careerHtml = read('apps/web/career.html');
const careerJs = read('apps/web/src/js/career.js');
const learningHtml = read('apps/web/learning.html');
const dashboardHtml = read('apps/web/dashboard.html');
const productCss = read('apps/web/src/css/product-ui.css');

test('learner pages share the same application navigation and design system', () => {
  for (const [name, html] of [
    ['assignments', assignmentsHtml],
    ['career', careerHtml],
    ['learning', learningHtml],
    ['dashboard', dashboardHtml]
  ]) {
    assert.match(html, /class="app-header"/, name);
    assert.match(html, /class="app-nav"/, name);
    assert.match(html, /product-ui\.css\?v=8\.4\.0/, name);
  }
  assert.match(productCss, /\.app-header/);
  assert.match(productCss, /\.app-nav a\.active/);
  assert.match(productCss, /@media\(max-width:780px\)/);
  assert.match(productCss, /@media\(max-width:440px\)/);
});

test('career header shows guest or account actions consistently', () => {
  assert.match(careerHtml, /id="loginLink"/);
  assert.match(careerHtml, /id="registerLink"/);
  assert.match(careerHtml, /id="careerUserChip" hidden/);
  assert.match(careerHtml, /id="logoutButton" type="button" hidden/);
  assert.match(careerJs, /careerUserChip'\)\.hidden = false/);
  assert.match(careerJs, /logoutButton'\)\.hidden = false/);
  assert.match(careerJs, /loginLink'\)\.hidden = true/);
  assert.match(careerJs, /registerLink'\)\.hidden = true/);
});

test('career and school heroes explain real learning steps without fake progress claims', () => {
  assert.match(careerHtml, /LỘ TRÌNH PHÁT TRIỂN NĂNG LỰC/);
  assert.match(careerHtml, /Nền tảng/);
  assert.match(careerHtml, /Thực hành/);
  assert.match(learningHtml, /TRÌNH TỰ HỌC TẬP/);
  assert.match(learningHtml, /Chọn lớp và bộ sách/);
  assert.doesNotMatch(learningHtml, /\+1 điểm tiến bộ/);
  assert.doesNotMatch(careerHtml, /software-development\.ts/);
});

test('assignment status counts and empty state are derived from API rows', () => {
  assert.match(assignmentsHtml, /id="assignmentTodo"/);
  assert.match(assignmentsHtml, /id="assignmentSubmitted"/);
  assert.match(assignmentsHtml, /id="assignmentGraded"/);
  assert.match(assignmentsJs, /loadedRows\.filter/);
  assert.match(assignmentsJs, /Hiện chưa có bài tập nào được giao/);
  assert.match(assignmentsJs, /assignmentTodo/);
  assert.match(assignmentsJs, /assignmentSubmitted/);
  assert.match(assignmentsJs, /assignmentGraded/);
});

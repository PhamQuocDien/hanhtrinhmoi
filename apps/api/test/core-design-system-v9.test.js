'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const pages = [
  'admin-login.html', 'admin-subscriptions.html', 'admin.html', 'assignments.html',
  'career.html', 'certificate.html', 'dashboard.html', 'exam.html', 'index.html',
  'learning.html', 'lesson.html', 'linux-workspace.html', 'login.html',
  'network-lab.html', 'register.html', 'survey.html', 'teacher.html'
];

test('all web workspaces load the V9 core design system last', () => {
  for (const page of pages) {
    const html = read(path.join('apps/web', page));
    const coreCssAsset = html.match(/\/src\/css\/core-ui\.css\?v=([0-9.]+)/)?.[0];
    const coreCss = coreCssAsset ? html.indexOf(coreCssAsset) : -1;
    assert.notEqual(coreCss, -1, page + ' must load core-ui.css with a cache version');
    assert.ok(coreCss < html.indexOf('</head>'), page + ' must load the stylesheet in <head>');
    const styleLinks = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)];
    assert.ok(styleLinks.length > 0, page + ' must keep its page stylesheets');
    for (const link of styleLinks) {
      if (link[0].includes('core-ui.css')) continue;
      assert.ok(link.index < coreCss, page + ' must load core-ui.css after existing styles');
    }
    assert.equal(html.indexOf(coreCssAsset), html.lastIndexOf(coreCssAsset), page + ' must not load it twice');
  }
});

test('V9 tokens and responsive/accessibility rules are present', () => {
  const css = read('apps/web/src/css/core-ui.css');
  assert.match(css, /--htm-bg:/);
  assert.match(css, /--htm-primary:/);
  assert.match(css, /--htm-teal:/);
  assert.match(css, /@media\(max-width:1080px\)/);
  assert.match(css, /@media\(max-width:780px\)/);
  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /@media print/);
});

test('existing authentication, learning, AI, teacher and admin integration hooks remain in place', () => {
  const expectedHooks = [
    ['login.html', 'id="loginForm"'],
    ['register.html', 'id="registerForm"'],
    ['dashboard.html', 'id="welcomeTitle"'],
    ['learning.html', 'id="subjectGrid"'],
    ['lesson.html', 'id="partsContainer"'],
    ['lesson.html', 'id="tutorForm"'],
    ['exam.html', 'id="examQuestions"'],
    ['career.html', 'id="groupGrid"'],
    ['career.html', 'id="courseDialog"'],
    ['teacher.html', 'id="classForm"'],
    ['teacher.html', 'id="submissionPanel"'],
    ['admin.html', 'id="htmMlPanel"'],
    ['admin.html', 'id="htmBrainPanel"'],
    ['network-lab.html', 'id="terminalForm"'],
    ['linux-workspace.html', 'id="runCode"']
  ];

  for (const [page, hook] of expectedHooks) {
    assert.ok(read(path.join('apps/web', page)).includes(hook), page + ' must retain ' + hook);
  }
});

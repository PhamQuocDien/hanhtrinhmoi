'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const directory = require('../../../content/career-paths/ute-subject-directory');
const careerCatalog = require('../../../content/career-paths/catalog');
const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('UTE subject directory covers the collected curriculum areas without duplicate entries', () => {
  const ids = directory.GROUPS.flatMap((group) => group.subjects.map((item) => item.id));
  const titles = directory.GROUPS.flatMap((group) => group.subjects.map((item) => item.title));
  assert.equal(directory.GROUPS.length, 7);
  assert.ok(ids.length >= 75, 'expected the expanded list of university subjects');
  assert.equal(new Set(ids).size, ids.length, 'subject IDs must be unique');
  assert.equal(new Set(titles).size, titles.length, 'duplicate subject titles should be merged');
  for (const group of directory.GROUPS) {
    assert.ok(group.title);
    assert.ok(group.description);
    assert.ok(group.subjects.length > 0);
    for (const item of group.subjects) {
      assert.ok(item.id && item.title && item.description);
      assert.ok(['core', 'elective', 'program-dependent', 'specialization', 'graduation'].includes(item.requirement), item.id);
    }
  }
});

test('directory links resolve only to real course IDs and approved internal practice tools', () => {
  const courses = new Set(careerCatalog.getAllCourses().map((item) => item.id));
  const allowedTools = new Set(['/network-lab.html', '/linux-workspace.html']);
  for (const group of directory.GROUPS) for (const item of group.subjects) {
    for (const courseId of item.relatedCourseIds) {
      assert.ok(courses.has(courseId), item.id + ' references missing course ' + courseId);
    }
    for (const tool of item.toolLinks) {
      assert.ok(allowedTools.has(tool.href), item.id + ' references an unsupported tool URL');
      assert.ok(tool.label);
    }
  }
});

test('public directory clearly distinguishes existing related courses, tools and planned subjects', () => {
  const result = directory.buildPublicDirectory(careerCatalog);
  const subjects = result.groups.flatMap((group) => group.subjects);
  assert.equal(result.summary.groupCount, 7);
  assert.equal(result.summary.subjectCount, subjects.length);
  assert.ok(subjects.some((item) => item.id === 'programming-techniques' && item.availability === 'related'));
  assert.ok(subjects.some((item) => item.id === 'computer-architecture' && item.availability === 'tool'));
  assert.ok(subjects.some((item) => item.id === 'cryptography' && item.availability === 'planned'));
  assert.match(result.disclaimer, /không phải đề cương chính thức/i);
  assert.ok(subjects.every((item) => item.requirementLabel && item.availabilityLabel));
});

test('career API and page expose searchable and filterable UTE subject directory hooks', () => {
  const route = read('apps/api/src/routes/career.routes.js');
  const html = read('apps/web/career.html');
  const js = read('apps/web/src/js/career.js');
  const css = read('apps/web/src/css/core-ui.css');
  assert.match(route, /router\.get\('\/subjects'/);
  assert.match(html, /id="uteSubjectDirectory"/);
  assert.match(html, /id="uteSubjectSearch"/);
  assert.match(html, /id="uteSubjectGroupFilter"/);
  assert.match(html, /id="uteSubjectAvailabilityFilter"/);
  assert.match(html, /id="uteSubjectGrid"/);
  assert.match(js, /apiRequest\('\/api\/career\/subjects'\)/);
  assert.match(js, /data-subject-course/);
  assert.match(css, /\.ute-subject-grid/);
  assert.match(css, /@media\(max-width:760px\)/);
});

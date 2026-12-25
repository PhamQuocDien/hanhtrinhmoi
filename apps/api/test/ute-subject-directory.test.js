'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const directory = require('../../../content/career-paths/ute-subject-directory');
const careerCatalog = require('../../../content/career-paths/catalog');
const subjectRoadmaps = require('../../../content/career-paths/ute-subject-roadmaps');
const subjectLessons = require('../../../content/career-paths/ute-subject-lesson-content');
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

test('all 85 UTE subjects have a complete, subject-specific 4-phase / 12-session roadmap', () => {
  const entries = directory.GROUPS.flatMap((group) => group.subjects);
  const ids = entries.map((item) => item.id).sort();
  assert.deepEqual(Object.keys(subjectRoadmaps.SPECS).sort(), ids, 'roadmap coverage must match the subject directory exactly');
  for (const item of entries) {
    const roadmap = subjectRoadmaps.getSubjectRoadmap(item.id, directory.GROUPS);
    assert.equal(roadmap.subjectId, item.id);
    assert.equal(roadmap.phaseCount, 4, item.id);
    assert.equal(roadmap.sessionCount, 12, item.id);
    assert.equal(roadmap.phases.length, 4, item.id);
    for (const phase of roadmap.phases) {
      assert.equal(phase.sessions.length, 3, item.id + ' / ' + phase.title);
      assert.ok(phase.title && phase.practice && phase.deliverable, item.id);
      for (const session of phase.sessions) assert.ok(session.title && session.focus, item.id);
    }
    assert.ok(roadmap.duration && roadmap.prerequisites && roadmap.capstone, item.id);
    assert.equal(roadmap.outcomes.length, 3, item.id);
    assert.equal(roadmap.assessment.length, 3, item.id);
  }
});

test('all 85 UTE subjects have lecture theory and three topic-specific exercises for every session', () => {
  const entries = directory.GROUPS.flatMap((group) => group.subjects);
  const ids = entries.map((item) => item.id).sort();
  assert.deepEqual(Object.keys(subjectLessons.PROFILES).sort(), ids, 'every subject must have an authored teaching profile');
  const allowedFamilies = new Set(['humanities', 'law', 'math', 'science', 'lab', 'engineering', 'programming', 'software', 'systems', 'security', 'data', 'business', 'language', 'skills', 'project']);
  for (const item of entries) {
    const profile = subjectLessons.PROFILES[item.id];
    assert.ok(allowedFamilies.has(profile.family), item.id + ' has an unknown teaching family');
    assert.ok(profile.lens && profile.context && profile.method && profile.pitfall, item.id + ' needs a complete teaching profile');
    const roadmap = subjectRoadmaps.getSubjectRoadmap(item.id, directory.GROUPS);
    assert.equal(roadmap.lessonCount, 12, item.id + ' lesson count');
    assert.equal(roadmap.exerciseCount, 36, item.id + ' exercise count');
    for (const phase of roadmap.phases) for (const session of phase.sessions) {
      assert.ok(session.objective && session.theory?.title, item.id + ' ' + session.title);
      assert.equal(session.theory.concepts.length, 4, item.id + ' theory sections');
      assert.ok(session.theory.concepts.every((part) => part.heading && part.body.length > 50), item.id + ' theory should contain explanations');
      assert.ok(session.theory.workedExample?.scenario && session.theory.workedExample.steps.length >= 3, item.id + ' worked example');
      assert.equal(session.exercises.length, 3, item.id + ' exercise count per session');
      assert.ok(session.exercises.every((exercise) => exercise.prompt.length > 50 && exercise.expectedOutput.length > 20), item.id + ' exercise detail');
      assert.equal(new Set(session.exercises.map((exercise) => exercise.prompt)).size, 3, item.id + ' exercises must be distinct');
      assert.equal(session.selfCheck.length, 3, item.id + ' self-check checklist');
    }
  }
});

test('topic guidance recognizes representative math, network and programming topics', () => {
  assert.ok(subjectLessons.findTopicGuide('Giới hạn và liên tục'));
  assert.ok(subjectLessons.findTopicGuide('VLAN, trunk và inter-VLAN routing'));
  assert.ok(subjectLessons.findTopicGuide('Stack và queue'));
});

test('public directory clearly distinguishes related courses, tools and independent roadmaps', () => {
  const result = directory.buildPublicDirectory(careerCatalog);
  const subjects = result.groups.flatMap((group) => group.subjects);
  assert.equal(result.summary.groupCount, 7);
  assert.equal(result.summary.subjectCount, subjects.length);
  assert.equal(result.summary.roadmapCount, subjects.length);
  assert.ok(subjects.every((item) => item.roadmapAvailable));
  assert.ok(subjects.some((item) => item.id === 'programming-techniques' && item.availability === 'related'));
  assert.ok(subjects.some((item) => item.id === 'computer-architecture' && item.availability === 'tool'));
  assert.ok(subjects.some((item) => item.id === 'cryptography' && item.availability === 'planned'));
  assert.match(result.disclaimer, /không phải đề cương chính thức/i);
  assert.ok(subjects.every((item) => /Có lộ trình riêng/.test(item.availabilityLabel)));
  assert.ok(subjects.every((item) => item.requirementLabel && item.availabilityLabel));
});

test('career API and page expose searchable and filterable UTE subject directory hooks', () => {
  const route = read('apps/api/src/routes/career.routes.js');
  const html = read('apps/web/career.html');
  const js = read('apps/web/src/js/career.js');
  const css = read('apps/web/src/css/core-ui.css');
  assert.match(route, /router\.get\('\/subjects'/);
  assert.match(route, /router\.get\('\/subjects\/:subjectId\/roadmap'/);
  assert.match(route, /getSubjectRoadmap\(/);
  assert.match(html, /id="uteSubjectDirectory"/);
  assert.match(html, /id="uteSubjectSearch"/);
  assert.match(html, /id="uteSubjectGroupFilter"/);
  assert.match(html, /id="uteSubjectAvailabilityFilter"/);
  assert.match(html, /id="uteSubjectGrid"/);
  assert.match(html, /id="uteSubjectRoadmapDialog"/);
  assert.match(html, /id="uteSubjectRoadmapContent"/);
  assert.match(js, /apiRequest\('\/api\/career\/subjects'\)/);
  assert.match(js, /data-subject-course/);
  assert.match(js, /data-subject-roadmap/);
  assert.match(js, /api\/career\/subjects\/' \+ encodeURIComponent\(subjectId\) \+ '\/roadmap/);
  assert.match(css, /\.ute-subject-grid/);
  assert.match(css, /\.ute-roadmap-dialog/);
  assert.match(css, /\.ute-subject-roadmap-button/);
  assert.match(css, /@media\(max-width:760px\)/);
});

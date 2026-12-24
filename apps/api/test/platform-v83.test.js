'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { PLANS, planById } = require('../src/services/subscription.service');
const { buildUniversityTheory } = require('../../../content/quality/theory-content');
const catalog = require('../../../content/career-paths/catalog');
const { LANGUAGE_MATCHERS, DEFAULT_LANGUAGE_IDS } = require('../src/services/code-runner.service');

test('Free, Go and Pro plans have ordered learning limits', () => {
  assert.deepEqual(PLANS.map((item) => item.id), ['free', 'go', 'pro']);
  assert.ok(planById('free').entitlements.aiDailyLimit < planById('go').entitlements.aiDailyLimit);
  assert.ok(planById('go').entitlements.aiDailyLimit < planById('pro').entitlements.aiDailyLimit);
  assert.equal(planById('free').entitlements.maxActiveCourses, 3);
  assert.equal(planById('go').entitlements.maxActiveCourses, 10);
  assert.ok(planById('pro').entitlements.certificates >= 1000);
  assert.match(planById('go').priceLabel, /Sắp công bố/);
});

test('all IT lessons expose the expanded 11-part theory structure', () => {
  let checked = 0;
  for (const course of catalog.getAllCourses()) {
    for (const module of course.modules) for (const lesson of module.lessons) {
      const theory = buildUniversityTheory({ courseTitle: course.title, moduleTitle: module.title, groupId: course.groupId, lesson });
      checked += 1;
      assert.equal(theory.pedagogyVersion, 'V8.3.0', course.id + '/' + lesson.id);
      assert.equal(theory.status, 'draft-teacher-review-required');
      assert.ok(theory.sections.length >= 11, course.id + '/' + lesson.id);
      assert.ok(theory.keyTerms.length >= 4);
      assert.ok(theory.assessmentBlueprint.questionTypes.some((item) => item.type === 'fill_blank'));
      assert.ok(theory.assessmentBlueprint.questionTypes.some((item) => ['code_challenge', 'design_task'].includes(item.type)));
    }
  }
  assert.equal(checked, 414);
});

test('Assembly NASM is offered only as an optional detected Judge0 runtime', () => {
  assert.ok(Array.isArray(LANGUAGE_MATCHERS.assembly));
  assert.equal(DEFAULT_LANGUAGE_IDS.assembly, undefined);
});

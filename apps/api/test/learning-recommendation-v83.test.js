'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCareerRecommendations } = require('../src/services/learning-recommendation.service');

const courses = [
  {
    id: 'net-basic', title: 'Mạng máy tính căn bản', skills: ['TCP/IP', 'Subnetting', 'Routing'],
    prerequisites: [],
    modules: [{ id: 'net-m1', title: 'IP Addressing' }],
    lessons: [{ id: 'net-l1', title: 'IPv4' }, { id: 'net-l2', title: 'Subnetting' }, { id: 'net-l3', title: 'Routing' }]
  },
  {
    id: 'net-advanced', title: 'Routing nâng cao', skills: ['OSPF', 'VLAN'],
    prerequisites: ['net-basic'],
    modules: [],
    lessons: [{ id: 'adv-l1', title: 'OSPF' }]
  }
];

test('recommendations prioritize review after a low score and suggest the next unlocked lesson', () => {
  const result = buildCareerRecommendations({
    courses,
    enrollments: [{ courseId: 'net-basic', completedLessonIds: ['net-l1'], status: 'in_progress' }],
    assessments: [{ courseId: 'net-basic', lessonId: 'net-l1', scopeType: 'lesson', status: 'submitted', autoGradedScore: 55, createdAt: '2026-12-24T08:00:00Z' }]
  });
  assert.equal(result.summary.enrolledCourses, 1);
  assert.equal(result.summary.completionPercent, 33);
  assert.equal(result.recommendations[0].type, 'review');
  assert.equal(result.recommendations[0].lessonId, 'net-l1');
  assert.ok(result.recommendations.some((item) => item.type === 'continue' && item.lessonId === 'net-l2'));
  assert.equal(result.recommendations.some((item) => item.type === 'explore' && item.courseId === 'net-advanced'), false);
});

test('a completed course with a passed final exam recommends the skill certificate', () => {
  const result = buildCareerRecommendations({
    courses: courses.slice(0, 1),
    enrollments: [{ courseId: 'net-basic', completedLessonIds: ['net-l1', 'net-l2', 'net-l3'], status: 'completed' }],
    assessments: [{ courseId: 'net-basic', scopeType: 'final', status: 'submitted', passed: true, score: 88, createdAt: '2026-12-24T08:00:00Z' }]
  });
  assert.equal(result.summary.completionPercent, 100);
  assert.equal(result.recommendations[0].type, 'certificate');
  assert.equal(result.recommendations[0].courseId, 'net-basic');
});

test('without assessment data recommendations disclose their rule-based nature', () => {
  const result = buildCareerRecommendations({ courses, enrollments: [], assessments: [] });
  assert.equal(result.mode, 'progress-analysis-rules');
  assert.match(result.confidenceNote, /Chưa có đủ kết quả kiểm tra/);
});

test('a newer passing result for a lesson suppresses an old low score recommendation', () => {
  const result = buildCareerRecommendations({
    courses: courses.slice(0, 1),
    enrollments: [{ courseId: 'net-basic', completedLessonIds: ['net-l1'], status: 'in_progress' }],
    assessments: [
      { courseId: 'net-basic', lessonId: 'net-l1', scopeType: 'lesson', status: 'submitted', autoGradedScore: 92, createdAt: '2026-12-24T09:00:00Z' },
      { courseId: 'net-basic', lessonId: 'net-l1', scopeType: 'lesson', status: 'submitted', autoGradedScore: 40, createdAt: '2026-12-23T09:00:00Z' }
    ]
  });
  assert.equal(result.recommendations.some((item) => item.type === 'review' && item.lessonId === 'net-l1'), false);
});

test('a next course is suggested only when its prerequisite course is completed', () => {
  const result = buildCareerRecommendations({
    courses,
    enrollments: [{ courseId: 'net-basic', completedLessonIds: ['net-l1', 'net-l2', 'net-l3'], status: 'completed' }],
    assessments: []
  });
  assert.ok(result.recommendations.some((item) => item.type === 'explore' && item.courseId === 'net-advanced'));
});

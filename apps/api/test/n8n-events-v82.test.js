'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeEvent, scoreBand, ALLOWED_EVENTS, getN8nStatus } = require('../src/services/n8n-events.service');

test('n8n event allowlist rejects unknown event names', () => {
  assert.equal(normalizeEvent('user.deleted', {}), null);
  assert.equal(ALLOWED_EVENTS.length, 3);
});

test('assessment event keeps only safe aggregate metadata and score band', () => {
  const event = normalizeEvent('learning.assessment.completed', {
    grade: 8,
    subjectCode: 'math',
    assessmentType: 'lesson',
    score: 76,
    passed: true,
    gradingMode: 'objective',
    userId: 'sensitive-user-id',
    email: 'student@example.com',
    answer: 'private free text'
  }, new Date('2026-12-20T01:00:00.000Z'));
  assert.equal(event.data.scoreBand, '70-84');
  assert.equal(event.data.passed, true);
  assert.equal(event.occurredAt, '2026-12-20T01:00:00.000Z');
  assert.equal('userId' in event.data, false);
  assert.equal('email' in event.data, false);
  assert.equal('answer' in event.data, false);
});

test('tutor event never exports student prompt or identity', () => {
  const event = normalizeEvent('learning.tutor.used', {
    grade: 9,
    subjectCode: 'ict',
    agentMode: 'knowledge-rag',
    toolCount: 4,
    fallback: false,
    message: 'private question',
    userId: 'private-id'
  });
  assert.deepEqual(event.data, {
    grade: 9,
    subjectCode: 'ict',
    agentMode: 'knowledge-rag',
    toolCount: 4,
    fallback: false
  });
});

test('score bands and disabled n8n defaults are deterministic', () => {
  assert.equal(scoreBand(49), '0-49');
  assert.equal(scoreBand(70), '70-84');
  assert.equal(scoreBand(100), '85-100');
  const originalUrl = process.env.N8N_WEBHOOK_URL;
  const originalSecret = process.env.N8N_WEBHOOK_SECRET;
  delete process.env.N8N_WEBHOOK_URL;
  delete process.env.N8N_WEBHOOK_SECRET;
  assert.equal(getN8nStatus().enabled, false);
  if (originalUrl !== undefined) process.env.N8N_WEBHOOK_URL = originalUrl;
  if (originalSecret !== undefined) process.env.N8N_WEBHOOK_SECRET = originalSecret;
});

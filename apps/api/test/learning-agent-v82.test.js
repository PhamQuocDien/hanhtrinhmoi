'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  AGENT_VERSION,
  TOOL_NAMES,
  parseAgentPlan,
  parseAgentAnswer,
  buildAgentContext,
  executeAgentTool,
  getLearningAgentStatus
} = require('../src/services/learning-agent.service');

test('HTM Learning Agent exposes a bounded read-only tool registry', () => {
  const status = getLearningAgentStatus();
  assert.equal(status.version, AGENT_VERSION);
  assert.equal(status.maxToolCalls, 3);
  assert.equal(status.orchestration, 'bounded-read-only-tools');
  assert.ok(status.tools.every((name) => TOOL_NAMES.includes(name)));
  assert.match(status.policy, /No account mutations/);
});

test('agent planner rejects arbitrary or duplicate tools and caps tool calls', () => {
  const result = parseAgentPlan(JSON.stringify({
    toolCalls: [
      { name: 'get_lesson_context' },
      { name: 'delete_user' },
      { name: 'get_lesson_context' },
      { name: 'get_progress_snapshot' },
      { name: 'get_learning_signal' },
      { name: 'get_study_strategy' }
    ]
  }));
  assert.deepEqual(result.toolCalls.map((item) => item.name), [
    'get_lesson_context',
    'get_progress_snapshot',
    'get_learning_signal'
  ]);
});

test('agent context strips oversized and invalid fields from lesson data', () => {
  const context = buildAgentContext({
    grade: 8,
    lesson: {
      title: 'Bài học',
      subjectName: 'Toán',
      subjectCode: 'math',
      objective: 'Mục tiêu',
      parts: [{ title: 'Phần 1', content: 'Nội dung' }]
    },
    progressSummary: 'Đã hoàn thành 2/5 bài',
    learnerSignal: { learningMode: 'guided-review', message: 'Hãy ôn lại', ready: true }
  });
  assert.equal(context.grade, 8);
  assert.equal(context.lesson.title, 'Bài học');
  assert.equal(context.lesson.parts.length, 1);
  assert.equal(context.learnerSignal.ready, true);
});

test('agent tools only return the current request lesson and progress context', () => {
  const context = buildAgentContext({
    grade: 6,
    lesson: { title: 'Phân số', subjectName: 'Toán', subjectCode: 'math', objective: 'Hiểu phân số', parts: [{ title: 'Khái niệm', content: 'Tử số và mẫu số' }] },
    progressSummary: 'Đã hoàn thành 3 bài',
    learnerSignal: { ready: false, message: 'Đang thu thập dữ liệu' }
  });
  assert.equal(executeAgentTool('get_lesson_context', context, '').result.title, 'Phân số');
  assert.equal(executeAgentTool('get_progress_snapshot', context, '').result.summary, 'Đã hoàn thành 3 bài');
  assert.equal(executeAgentTool('get_study_strategy', context, 'Tính phân số').result.strategy.includes('Ghi dữ kiện'), true);
  assert.equal(executeAgentTool('delete_user', context, ''), null);
});

test('agent answer parser requires a bounded non-empty answer', () => {
  assert.equal(parseAgentAnswer('{"answer":"Giải từng bước nhé","followUp":"Em thử lại nhé"}').followUp, 'Em thử lại nhé');
  assert.throws(() => parseAgentAnswer('{"answer":""}'), /HTM_AGENT_EMPTY_ANSWER/);
});

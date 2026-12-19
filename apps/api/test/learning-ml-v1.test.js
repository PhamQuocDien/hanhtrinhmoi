'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  INPUT_SIZE,
  HIDDEN_SIZE,
  buildLearnerFeatures,
  forward,
  trainOne
} = require('../src/services/learning-ml.service');

test('HTM ML feature builder returns eight bounded numeric features without learner identifiers', () => {
  const features = buildLearnerFeatures({
    attempts: [
      { score: 45, passed: false, createdAt: '2026-01-01T00:00:00.000Z' },
      { score: 80, passed: true, createdAt: '2026-01-03T00:00:00.000Z' },
      { score: 90, passed: true, createdAt: '2026-01-05T00:00:00.000Z' }
    ],
    progressDocs: [{ lessons: [{ passed: true }, { passed: false }] }],
    totalLessons: 4,
    grade: 8,
    assessmentType: 'lesson',
    now: new Date('2026-01-06T00:00:00.000Z')
  });

  assert.equal(features.length, INPUT_SIZE);
  assert.ok(features.every((value) => Number.isFinite(value) && value >= 0 && value <= 1));
  assert.equal(features[3], 0.25);
  assert.equal(features[6], 7 / 11);
  assert.equal(features[7], 1);
});

test('HTM neural network has a bounded probability output and a fixed 8-6-1 shape', () => {
  let state = {
    inputWeights: Array.from({ length: HIDDEN_SIZE }, () => Array(INPUT_SIZE).fill(0.05)),
    hiddenBiases: Array(HIDDEN_SIZE).fill(0),
    outputWeights: Array(HIDDEN_SIZE).fill(0.05),
    outputBias: 0
  };
  const prediction = forward([0.5, 0.5, 0, 0.2, 0.5, 0.8, 0.4, 1], state);
  assert.ok(prediction.probability > 0 && prediction.probability < 1);
  assert.equal(prediction.hidden.length, HIDDEN_SIZE);
  assert.equal(prediction.input.length, INPUT_SIZE);
});

test('HTM neural training step updates weights and reports finite binary cross-entropy loss', () => {
  const state = {
    inputWeights: Array.from({ length: HIDDEN_SIZE }, () => Array(INPUT_SIZE).fill(0.01)),
    hiddenBiases: Array(HIDDEN_SIZE).fill(0),
    outputWeights: Array(HIDDEN_SIZE).fill(0.01),
    outputBias: 0
  };
  const features = [0.9, 0.9, 0.8, 0.7, 0.8, 0.9, 0.5, 1];
  const trained = trainOne(features, true, state);
  assert.ok(Number.isFinite(trained.loss));
  assert.notDeepEqual(trained.state.outputWeights, state.outputWeights);
  assert.notDeepEqual(trained.state.inputWeights, state.inputWeights);
});

test('HTM ML model feature builder handles a learner with no historical attempts', () => {
  const features = buildLearnerFeatures({ grade: 1, totalLessons: 0, attempts: [], progressDocs: [] });
  assert.deepEqual(features, [0.5, 0.5, 0, 0, 0.5, 0, 0, 1]);
});

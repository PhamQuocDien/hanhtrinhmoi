'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  INPUT_SIZE,
  HIDDEN_SIZE,
  SECOND_HIDDEN_SIZE,
  buildLearnerFeatures,
  createInitialState,
  stateFromDocument,
  forward,
  trainOne,
  evaluateModel
} = require('../src/services/learning-ml-v2.service');

test('HTM Neural V2 builds eight bounded privacy-preserving learning features', () => {
  const features = buildLearnerFeatures({
    attempts: [
      { score: 45, passed: false, createdAt: '2026-10-01T00:00:00.000Z' },
      { score: 80, passed: true, createdAt: '2026-10-03T00:00:00.000Z' },
      { score: 90, passed: true, createdAt: '2026-10-05T00:00:00.000Z' }
    ],
    progressDocs: [{ lessons: [{ passed: true }, { passed: false }] }],
    totalLessons: 4,
    grade: 8,
    assessmentType: 'lesson',
    now: new Date('2026-10-06T00:00:00.000Z')
  });

  assert.equal(features.length, INPUT_SIZE);
  assert.ok(features.every((value) => Number.isFinite(value) && value >= 0 && value <= 1));
  assert.equal(features[3], 0.25);
  assert.equal(features[6], 7 / 11);
  assert.equal(features[7], 1);
});

test('HTM Neural V2 has the expected 8-16-8-1 neural architecture', () => {
  const state = createInitialState();
  const prediction = forward([0.5, 0.5, 0, 0.2, 0.5, 0.8, 0.4, 1], state);

  assert.equal(state.inputWeights.length, HIDDEN_SIZE);
  assert.ok(state.inputWeights.every((row) => row.length === INPUT_SIZE));
  assert.equal(state.secondLayerWeights.length, SECOND_HIDDEN_SIZE);
  assert.ok(state.secondLayerWeights.every((row) => row.length === HIDDEN_SIZE));
  assert.equal(state.outputWeights.length, SECOND_HIDDEN_SIZE);
  assert.equal(prediction.hidden.length, HIDDEN_SIZE);
  assert.equal(prediction.secondHidden.length, SECOND_HIDDEN_SIZE);
  assert.ok(prediction.probability > 0 && prediction.probability < 1);
});

test('HTM Neural V2 backpropagation updates both hidden layers and output weights', () => {
  const state = createInitialState();
  const features = [0.9, 0.9, 0.8, 0.7, 0.8, 0.9, 0.5, 1];
  const trained = trainOne(features, true, state);

  assert.ok(Number.isFinite(trained.loss));
  assert.notDeepEqual(trained.state.outputWeights, state.outputWeights);
  assert.notDeepEqual(trained.state.secondLayerWeights, state.secondLayerWeights);
  assert.notDeepEqual(trained.state.inputWeights, state.inputWeights);
});

test('HTM Neural V2 computes precision, recall, F1 and balanced accuracy', () => {
  const state = createInitialState();
  state.inputWeights = Array.from({ length: HIDDEN_SIZE }, () => Array(INPUT_SIZE).fill(0));
  state.hiddenBiases = Array(HIDDEN_SIZE).fill(0);
  state.secondLayerWeights = Array.from({ length: SECOND_HIDDEN_SIZE }, () => Array(HIDDEN_SIZE).fill(0));
  state.secondLayerBiases = Array(SECOND_HIDDEN_SIZE).fill(0);
  state.outputWeights = Array(SECOND_HIDDEN_SIZE).fill(0);
  state.outputBias = 0;

  const metrics = evaluateModel(state, [
    { features: Array(INPUT_SIZE).fill(0.5), label: true },
    { features: Array(INPUT_SIZE).fill(0.5), label: false }
  ]);

  assert.equal(metrics.accuracy, 0.5);
  assert.equal(metrics.precision, 0.5);
  assert.equal(metrics.recall, 1);
  assert.ok(Math.abs(metrics.f1 - (2 / 3)) < 1e-12);
  assert.equal(metrics.balancedAccuracy, 0.5);
  assert.deepEqual(metrics.confusionMatrix, {
    truePositive: 1,
    falsePositive: 1,
    trueNegative: 0,
    falseNegative: 0
  });
});

test('HTM Neural V2 safely initializes new layers when reading a V1 model shape', () => {
  const migrated = stateFromDocument({
    modelVersion: '1.0.0',
    inputWeights: Array.from({ length: 6 }, () => Array(INPUT_SIZE).fill(0.1)),
    hiddenBiases: Array(6).fill(0),
    outputWeights: Array(6).fill(0.1),
    outputBias: 0,
    trainingExamples: 40,
    revision: 5
  });

  assert.equal(migrated.inputWeights.length, HIDDEN_SIZE);
  assert.equal(migrated.secondLayerWeights.length, SECOND_HIDDEN_SIZE);
  assert.equal(migrated.secondLayerBiases.length, SECOND_HIDDEN_SIZE);
  assert.equal(migrated.outputWeights.length, SECOND_HIDDEN_SIZE);
  assert.equal(migrated.trainingExamples, 40);
  assert.equal(migrated.revision, 5);
});

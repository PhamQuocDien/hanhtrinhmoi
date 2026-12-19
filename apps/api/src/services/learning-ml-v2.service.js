'use strict';

const LearningMLModel = require('../models/LearningMLModel');
const LearningMLExample = require('../models/LearningMLExample');

const MODEL_KEY = 'htm-mastery-predictor-v2';
const MODEL_VERSION = '2.0.0';
const INPUT_SIZE = 8;
const HIDDEN_SIZE = 16;
const SECOND_HIDDEN_SIZE = 8;
const DEFAULT_MIN_EXAMPLES = 60;
const DEFAULT_TRAINING_LIMIT = 3000;
const DEFAULT_EPOCHS = 30;
const MAX_EPOCHS = 60;
const LEARNING_RATE = 0.025;
const L2_REGULARIZATION = 0.0002;
const WEIGHT_LIMIT = 4;
const EARLY_STOPPING_PATIENCE = 7;
let autoRetrainPromise = null;

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, Number.isFinite(Number(value)) ? Number(value) : min));
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function safeDate(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date : null;
}

function buildLearnerFeatures({ attempts = [], progressDocs = [], totalLessons = 0, grade = 1, assessmentType = 'lesson', now = new Date() } = {}) {
  const rows = (Array.isArray(attempts) ? attempts : [])
    .filter((item) => Number.isFinite(Number(item?.score)))
    .map((item) => ({
      score: clamp(Number(item.score) / 100),
      passed: Boolean(item.passed),
      createdAt: safeDate(item.createdAt)
    }))
    .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0))
    .slice(-10);

  const averageScore = rows.length ? mean(rows.map((item) => item.score)) : 0.5;
  const passRate = rows.length ? mean(rows.map((item) => item.passed ? 1 : 0)) : 0.5;
  const attemptCount = clamp(rows.length / 10);
  const docs = Array.isArray(progressDocs) ? progressDocs : [progressDocs].filter(Boolean);
  const lessons = docs.flatMap((doc) => Array.isArray(doc?.lessons) ? doc.lessons : []);
  const completedLessons = lessons.filter((item) => Boolean(item?.passed)).length;
  const completionRatio = Number(totalLessons) > 0 ? clamp(completedLessons / Number(totalLessons)) : 0;

  const recent = rows.slice(-3).map((item) => item.score);
  const previous = rows.slice(-6, -3).map((item) => item.score);
  const trend = previous.length ? clamp(0.5 + mean(recent) - mean(previous)) : 0.5;
  const lastAttempt = rows.length ? rows[rows.length - 1].createdAt : null;
  const elapsedDays = lastAttempt ? Math.max(0, (new Date(now).getTime() - lastAttempt.getTime()) / 86400000) : null;
  const recency = elapsedDays === null ? 0 : clamp(Math.exp(-elapsedDays / 21));
  const gradeNormalized = clamp((Number(grade) - 1) / 11);
  const isLessonAssessment = assessmentType === 'lesson' ? 1 : 0;

  return [
    averageScore,
    passRate,
    attemptCount,
    completionRatio,
    trend,
    recency,
    gradeNormalized,
    isLessonAssessment
  ].map((value) => clamp(value));
}

function seedValue(row, column, salt = 1) {
  const raw = Math.sin((row + 1) * 12.9898 + (column + 1) * 78.233 + salt * 37.719) * 43758.5453;
  return (raw - Math.floor(raw) - 0.5) * 0.22;
}

function createInitialState() {
  return {
    key: MODEL_KEY,
    modelVersion: MODEL_VERSION,
    architecture: 'multilayer-perceptron-8-16-8-1',
    inputWeights: Array.from({ length: HIDDEN_SIZE }, (_unused, row) => Array.from({ length: INPUT_SIZE }, (_value, column) => seedValue(row, column, 1))),
    hiddenBiases: Array(HIDDEN_SIZE).fill(0),
    secondLayerWeights: Array.from({ length: SECOND_HIDDEN_SIZE }, (_unused, row) => Array.from({ length: HIDDEN_SIZE }, (_value, column) => seedValue(row, column, 2))),
    secondLayerBiases: Array(SECOND_HIDDEN_SIZE).fill(0),
    outputWeights: Array.from({ length: SECOND_HIDDEN_SIZE }, (_unused, index) => seedValue(index, 0, 3)),
    outputBias: 0,
    trainingExamples: 0,
    revision: 0,
    lastLoss: null,
    validationAccuracy: null,
    validationLogLoss: null,
    validationPrecision: null,
    validationRecall: null,
    validationF1: null,
    validationBalancedAccuracy: null,
    lastTrainedAt: null,
    lastRetrainedAt: null
  };
}

function stateFromDocument(document) {
  const raw = document?.toObject ? document.toObject() : (document || {});
  const initial = createInitialState();
  const validMatrix = (matrix, rows, columns) => Array.isArray(matrix)
    && matrix.length === rows
    && matrix.every((row) => Array.isArray(row) && row.length === columns);
  const inputWeights = validMatrix(raw.inputWeights, HIDDEN_SIZE, INPUT_SIZE)
    ? raw.inputWeights.map((row) => row.map((value) => Number(value) || 0))
    : initial.inputWeights;
  const hiddenBiases = Array.isArray(raw.hiddenBiases) && raw.hiddenBiases.length === HIDDEN_SIZE
    ? raw.hiddenBiases.map((value) => Number(value) || 0)
    : initial.hiddenBiases;
  const secondLayerWeights = validMatrix(raw.secondLayerWeights, SECOND_HIDDEN_SIZE, HIDDEN_SIZE)
    ? raw.secondLayerWeights.map((row) => row.map((value) => Number(value) || 0))
    : initial.secondLayerWeights;
  const secondLayerBiases = Array.isArray(raw.secondLayerBiases) && raw.secondLayerBiases.length === SECOND_HIDDEN_SIZE
    ? raw.secondLayerBiases.map((value) => Number(value) || 0)
    : initial.secondLayerBiases;
  const outputWeights = Array.isArray(raw.outputWeights) && raw.outputWeights.length === SECOND_HIDDEN_SIZE
    ? raw.outputWeights.map((value) => Number(value) || 0)
    : initial.outputWeights;

  return {
    ...initial,
    ...raw,
    inputWeights,
    hiddenBiases,
    secondLayerWeights,
    secondLayerBiases,
    outputWeights,
    outputBias: Number(raw.outputBias) || 0,
    trainingExamples: Math.max(0, Number(raw.trainingExamples) || 0),
    revision: Math.max(0, Number(raw.revision) || 0)
  };
}

function sigmoid(value) {
  const bounded = Math.max(-30, Math.min(30, value));
  return 1 / (1 + Math.exp(-bounded));
}

function forward(features, modelState) {
  const state = stateFromDocument(modelState);
  const input = (Array.isArray(features) ? features : []).slice(0, INPUT_SIZE).map((value) => clamp(value));
  while (input.length < INPUT_SIZE) input.push(0);

  const hidden = state.inputWeights.map((weights, index) => Math.tanh(
    weights.reduce((sum, weight, featureIndex) => sum + weight * input[featureIndex], 0) + state.hiddenBiases[index]
  ));
  const secondHidden = state.secondLayerWeights.map((weights, index) => Math.tanh(
    weights.reduce((sum, weight, hiddenIndex) => sum + weight * hidden[hiddenIndex], 0) + state.secondLayerBiases[index]
  ));
  const logit = secondHidden.reduce((sum, value, index) => sum + value * state.outputWeights[index], state.outputBias);
  return { probability: sigmoid(logit), input, hidden, secondHidden };
}

function clampWeight(value) {
  return Math.max(-WEIGHT_LIMIT, Math.min(WEIGHT_LIMIT, Number(value) || 0));
}

function trainOne(features, label, originalState, learningRate = LEARNING_RATE, sampleWeight = 1) {
  const state = stateFromDocument(originalState);
  const target = label ? 1 : 0;
  const result = forward(features, state);
  const safeRate = Math.min(0.1, Math.max(0.0001, Number(learningRate) || LEARNING_RATE));
  const safeSampleWeight = Math.min(4, Math.max(0.25, Number(sampleWeight) || 1));
  const deltaOutput = (result.probability - target) * safeSampleWeight;
  const previousOutputWeights = state.outputWeights.slice();
  const previousSecondLayerWeights = state.secondLayerWeights.map((row) => row.slice());

  for (let index = 0; index < SECOND_HIDDEN_SIZE; index += 1) {
    const gradient = deltaOutput * result.secondHidden[index] + L2_REGULARIZATION * state.outputWeights[index];
    state.outputWeights[index] = clampWeight(state.outputWeights[index] - safeRate * gradient);
  }
  state.outputBias = clampWeight(state.outputBias - safeRate * deltaOutput);

  const secondDeltas = Array(SECOND_HIDDEN_SIZE).fill(0);
  for (let index = 0; index < SECOND_HIDDEN_SIZE; index += 1) {
    secondDeltas[index] = deltaOutput * previousOutputWeights[index] * (1 - result.secondHidden[index] ** 2);
    for (let hiddenIndex = 0; hiddenIndex < HIDDEN_SIZE; hiddenIndex += 1) {
      const weight = state.secondLayerWeights[index][hiddenIndex];
      const gradient = secondDeltas[index] * result.hidden[hiddenIndex] + L2_REGULARIZATION * weight;
      state.secondLayerWeights[index][hiddenIndex] = clampWeight(weight - safeRate * gradient);
    }
    state.secondLayerBiases[index] = clampWeight(state.secondLayerBiases[index] - safeRate * secondDeltas[index]);
  }

  for (let hiddenIndex = 0; hiddenIndex < HIDDEN_SIZE; hiddenIndex += 1) {
    let propagated = 0;
    for (let secondIndex = 0; secondIndex < SECOND_HIDDEN_SIZE; secondIndex += 1) {
      propagated += secondDeltas[secondIndex] * previousSecondLayerWeights[secondIndex][hiddenIndex];
    }
    const deltaHidden = propagated * (1 - result.hidden[hiddenIndex] ** 2);
    for (let featureIndex = 0; featureIndex < INPUT_SIZE; featureIndex += 1) {
      const weight = state.inputWeights[hiddenIndex][featureIndex];
      const gradient = deltaHidden * result.input[featureIndex] + L2_REGULARIZATION * weight;
      state.inputWeights[hiddenIndex][featureIndex] = clampWeight(weight - safeRate * gradient);
    }
    state.hiddenBiases[hiddenIndex] = clampWeight(state.hiddenBiases[hiddenIndex] - safeRate * deltaHidden);
  }

  const epsilon = 1e-7;
  const probability = clamp(result.probability, epsilon, 1 - epsilon);
  const loss = -safeSampleWeight * (target * Math.log(probability) + (1 - target) * Math.log(1 - probability));
  return { state, loss, probability: result.probability };
}

async function getOrCreateModel() {
  const initial = createInitialState();
  try {
    return await LearningMLModel.findOneAndUpdate(
      { key: MODEL_KEY },
      { $setOnInsert: initial },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error?.code === 11000) return LearningMLModel.findOne({ key: MODEL_KEY });
    throw error;
  }
}

function minTrainingExamples() {
  const configured = Number(process.env.HTM_ML_MIN_TRAINING_EXAMPLES);
  return Math.min(1000, Math.max(20, Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_MIN_EXAMPLES));
}

async function getModelStatus() {
  const [document, datasetCount] = await Promise.all([
    getOrCreateModel(),
    LearningMLExample.countDocuments({ source: 'school-assessment-outcome' })
  ]);
  const state = stateFromDocument(document);
  const hasValidationMetrics = state.validationAccuracy !== null && state.validationAccuracy !== undefined
    && Number.isFinite(Number(state.validationAccuracy));
  const ready = state.modelVersion === MODEL_VERSION
    && datasetCount >= minTrainingExamples()
    && hasValidationMetrics;
  return {
    modelId: MODEL_KEY,
    name: 'HTM Neural Learning Predictor V2',
    version: MODEL_VERSION,
    architecture: 'Mạng neural sâu 8 đầu vào · 16 nút ẩn · 8 nút ẩn · 1 đầu ra',
    architectureCode: '8–16–8–1',
    purpose: 'Ước lượng khả năng đạt bài kiểm tra kế tiếp để cá nhân hóa lộ trình ôn tập.',
    state: ready ? 'ready' : datasetCount > 0 ? 'learning' : 'cold-start',
    ready,
    trainingExamples: datasetCount,
    minimumTrainingExamples: minTrainingExamples(),
    validationAccuracy: hasValidationMetrics ? Number(state.validationAccuracy) : null,
    validationLogLoss: Number.isFinite(Number(state.validationLogLoss)) ? Number(state.validationLogLoss) : null,
    validationPrecision: Number.isFinite(Number(state.validationPrecision)) ? Number(state.validationPrecision) : null,
    validationRecall: Number.isFinite(Number(state.validationRecall)) ? Number(state.validationRecall) : null,
    validationF1: Number.isFinite(Number(state.validationF1)) ? Number(state.validationF1) : null,
    validationBalancedAccuracy: Number.isFinite(Number(state.validationBalancedAccuracy)) ? Number(state.validationBalancedAccuracy) : null,
    lastTrainedAt: state.lastTrainedAt || null,
    lastRetrainedAt: state.lastRetrainedAt || null,
    revision: state.revision
  };
}

async function trainOnOutcome({ features, label } = {}) {
  const normalized = (Array.isArray(features) ? features : []).slice(0, INPUT_SIZE).map((value) => clamp(value));
  if (normalized.length !== INPUT_SIZE || typeof label !== 'boolean') return { trained: false, reason: 'invalid-training-example' };

  // Keep only anonymous numeric features and the verified pass/fail label.
  await LearningMLExample.create({ features: normalized, label, source: 'school-assessment-outcome' });

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const document = await getOrCreateModel();
    const current = stateFromDocument(document);
    const trained = trainOne(normalized, label, current);
    const result = await LearningMLModel.updateOne(
      { key: MODEL_KEY, revision: current.revision },
      {
        $set: {
          modelVersion: MODEL_VERSION,
          architecture: 'multilayer-perceptron-8-16-8-1',
          inputWeights: trained.state.inputWeights,
          hiddenBiases: trained.state.hiddenBiases,
          secondLayerWeights: trained.state.secondLayerWeights,
          secondLayerBiases: trained.state.secondLayerBiases,
          outputWeights: trained.state.outputWeights,
          outputBias: trained.state.outputBias,
          lastLoss: trained.loss,
          lastTrainedAt: new Date()
        },
        $inc: { revision: 1, trainingExamples: 1 }
      }
    );
    if (result.modifiedCount === 1) {
      const updated = await LearningMLModel.findOne({ key: MODEL_KEY }).select('trainingExamples validationAccuracy').lean();
      const count = await LearningMLExample.countDocuments({ source: 'school-assessment-outcome' });
      const hasValidation = updated?.validationAccuracy !== null && updated?.validationAccuracy !== undefined\n        && Number.isFinite(Number(updated.validationAccuracy));\n      if (count >= minTrainingExamples() && (!hasValidation || count === minTrainingExamples() || count % 100 === 0)) {
        try { await runAutomaticRetraining(); } catch (_error) { /* Online learning remains available. */ }
      }
      return { trained: true, trainingExamples: count };
    }
  }
  return { trained: false, reason: 'model-update-conflict' };
}

async function runAutomaticRetraining() {
  if (autoRetrainPromise) return autoRetrainPromise;
  autoRetrainPromise = retrainModel({ limit: DEFAULT_TRAINING_LIMIT, epochs: DEFAULT_EPOCHS })
    .finally(() => { autoRetrainPromise = null; });
  return autoRetrainPromise;
}

function shuffleDeterministically(rows, seed) {
  const values = rows.slice();
  let state = seed >>> 0;
  for (let index = values.length - 1; index > 0; index -= 1) {
    state = (1664525 * state + 1013904223) >>> 0;
    const swapIndex = state % (index + 1);
    [values[index], values[swapIndex]] = [values[swapIndex], values[index]];
  }
  return values;
}

function evaluateModel(modelState, rows) {
  let truePositive = 0;
  let falsePositive = 0;
  let trueNegative = 0;
  let falseNegative = 0;
  let loss = 0;

  for (const row of rows) {
    const probability = clamp(forward(row.features, modelState).probability, 1e-7, 1 - 1e-7);
    const target = row.label ? 1 : 0;
    const predicted = probability >= 0.5;
    if (predicted && target) truePositive += 1;
    else if (predicted && !target) falsePositive += 1;
    else if (!predicted && !target) trueNegative += 1;
    else falseNegative += 1;
    loss += -(target * Math.log(probability) + (1 - target) * Math.log(1 - probability));
  }

  const accuracy = rows.length ? (truePositive + trueNegative) / rows.length : null;
  const precision = truePositive + falsePositive ? truePositive / (truePositive + falsePositive) : 0;
  const recall = truePositive + falseNegative ? truePositive / (truePositive + falseNegative) : null;
  const specificity = trueNegative + falsePositive ? trueNegative / (trueNegative + falsePositive) : null;
  const f1 = recall !== null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : null;
  const balancedAccuracy = recall !== null && specificity !== null ? (recall + specificity) / 2 : null;

  return {
    accuracy,
    logLoss: rows.length ? loss / rows.length : null,
    precision,
    recall,
    f1,
    balancedAccuracy,
    confusionMatrix: { truePositive, falsePositive, trueNegative, falseNegative }
  };
}

function classWeights(rows) {
  const positives = rows.filter((row) => Boolean(row.label)).length;
  const negatives = rows.length - positives;
  if (!positives || !negatives) return { positive: 1, negative: 1 };
  return {
    positive: Math.min(3, rows.length / (2 * positives)),
    negative: Math.min(3, rows.length / (2 * negatives))
  };
}

async function retrainModel({ limit = DEFAULT_TRAINING_LIMIT, epochs = DEFAULT_EPOCHS } = {}) {
  const safeLimit = Math.min(5000, Math.max(40, Number(limit) || DEFAULT_TRAINING_LIMIT));
  const safeEpochs = Math.min(MAX_EPOCHS, Math.max(5, Number(epochs) || DEFAULT_EPOCHS));
  const rows = await LearningMLExample.find({ source: 'school-assessment-outcome' })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .select('features label createdAt -_id')
    .lean();
  rows.reverse();

  if (rows.length < minTrainingExamples()) {
    const error = new Error('Chưa đủ dữ liệu học tập thật để huấn luyện lại HTM Neural V2.');
    error.code = 'HTM_ML_NOT_ENOUGH_DATA';
    error.required = minTrainingExamples();
    error.available = rows.length;
    throw error;
  }
  const labels = new Set(rows.map((row) => Boolean(row.label)));
  if (labels.size < 2) {
    const error = new Error('Cần cả kết quả đạt và chưa đạt để huấn luyện mô hình cân bằng.');
    error.code = 'HTM_ML_NEEDS_BOTH_CLASSES';
    throw error;
  }

  const splitAt = Math.max(1, Math.floor(rows.length * 0.8));
  const trainingRows = rows.slice(0, splitAt);
  const validationRows = rows.slice(splitAt);
  if (!validationRows.length\n    || new Set(trainingRows.map((row) => Boolean(row.label))).size < 2\n    || new Set(validationRows.map((row) => Boolean(row.label))).size < 2) {
    const error = new Error('Cả tập huấn luyện và tập kiểm định theo thời gian đều cần có kết quả đạt và chưa đạt.');
    error.code = 'HTM_ML_INVALID_SPLIT';
    throw error;
  }

  const weights = classWeights(trainingRows);
  let state = createInitialState();
  let bestState = state;
  let bestMetrics = evaluateModel(state, validationRows);
  let bestEpoch = 0;
  let epochsWithoutImprovement = 0;
  let lastEpochLoss = null;

  for (let epoch = 0; epoch < safeEpochs; epoch += 1) {
    const ordered = shuffleDeterministically(trainingRows, rows.length + epoch + 1);
    let epochLoss = 0;
    for (const row of ordered) {
      const sampleWeight = row.label ? weights.positive : weights.negative;
      const result = trainOne(row.features, Boolean(row.label), state, LEARNING_RATE, sampleWeight);
      state = result.state;
      epochLoss += result.loss;
    }
    lastEpochLoss = ordered.length ? epochLoss / ordered.length : null;

    const metrics = evaluateModel(state, validationRows);
    if (metrics.logLoss !== null && (bestMetrics.logLoss === null || metrics.logLoss < bestMetrics.logLoss - 0.00001)) {
      bestMetrics = metrics;
      bestState = state;
      bestEpoch = epoch + 1;
      epochsWithoutImprovement = 0;
    } else {
      epochsWithoutImprovement += 1;
      if (epochsWithoutImprovement >= EARLY_STOPPING_PATIENCE) break;
    }
  }

  const current = await getOrCreateModel();
  const revision = Number(current.revision || 0);
  const saved = await LearningMLModel.updateOne(
    { key: MODEL_KEY, revision },
    {
      $set: {
        modelVersion: MODEL_VERSION,
        architecture: 'multilayer-perceptron-8-16-8-1',
        inputWeights: bestState.inputWeights,
        hiddenBiases: bestState.hiddenBiases,
        secondLayerWeights: bestState.secondLayerWeights,
        secondLayerBiases: bestState.secondLayerBiases,
        outputWeights: bestState.outputWeights,
        outputBias: bestState.outputBias,
        trainingExamples: rows.length,
        lastLoss: lastEpochLoss,
        validationAccuracy: bestMetrics.accuracy,
        validationLogLoss: bestMetrics.logLoss,
        validationPrecision: bestMetrics.precision,
        validationRecall: bestMetrics.recall,
        validationF1: bestMetrics.f1,
        validationBalancedAccuracy: bestMetrics.balancedAccuracy,
        lastTrainedAt: new Date(),
        lastRetrainedAt: new Date()
      },
      $inc: { revision: 1 }
    }
  );
  if (saved.modifiedCount !== 1) {
    const error = new Error('Mô hình vừa được cập nhật ở tiến trình khác; hãy thử huấn luyện lại.');
    error.code = 'HTM_ML_REVISION_CONFLICT';
    throw error;
  }

  return { ...(await getModelStatus()), bestEpoch, validationConfusionMatrix: bestMetrics.confusionMatrix };
}

async function predictOutcome({ features } = {}) {
  const status = await getModelStatus();
  if (!status.ready) {
    return {
      ...status,
      passProbability: null,
      learningMode: 'collecting-data',
      message: 'HTM Neural V2 đang tích lũy kết quả học tập thật; chưa đủ dữ liệu đã kiểm định để dự đoán đáng tin cậy.'
    };
  }

  const model = await LearningMLModel.findOne({ key: MODEL_KEY }).lean();
  const probability = clamp(forward(features, stateFromDocument(model)).probability);
  const learningMode = probability < 0.4 ? 'guided-review' : probability < 0.72 ? 'guided-practice' : 'challenge';
  return {
    ...status,
    passProbability: Math.round(probability * 1000) / 10,
    learningMode,
    message: 'Đây là dự đoán tham khảo từ lịch sử học tập, không phải điểm chấm hoặc quyết định đạt/rớt.'
  };
}

module.exports = {
  MODEL_KEY,
  MODEL_VERSION,
  INPUT_SIZE,
  HIDDEN_SIZE,
  SECOND_HIDDEN_SIZE,
  buildLearnerFeatures,
  createInitialState,
  stateFromDocument,
  forward,
  trainOne,
  evaluateModel,
  trainOnOutcome,
  getModelStatus,
  predictOutcome,
  retrainModel
};

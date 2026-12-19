'use strict';

const LearningMLModel = require('../models/LearningMLModel');
const LearningMLExample = require('../models/LearningMLExample');

const MODEL_KEY = 'htm-mastery-predictor';
const MODEL_VERSION = '1.0.0';
const INPUT_SIZE = 8;
const HIDDEN_SIZE = 6;
const DEFAULT_MIN_EXAMPLES = 40;
const DEFAULT_TRAINING_LIMIT = 2000;
const DEFAULT_EPOCHS = 18;
const LEARNING_RATE = 0.045;
const WEIGHT_LIMIT = 4;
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
  return (raw - Math.floor(raw) - 0.5) * 0.3;
}

function createInitialState() {
  return {
    key: MODEL_KEY,
    modelVersion: MODEL_VERSION,
    architecture: 'multilayer-perceptron-8-6-1',
    inputWeights: Array.from({ length: HIDDEN_SIZE }, (_unused, row) => Array.from({ length: INPUT_SIZE }, (_value, column) => seedValue(row, column))),
    hiddenBiases: Array(HIDDEN_SIZE).fill(0),
    outputWeights: Array.from({ length: HIDDEN_SIZE }, (_unused, index) => seedValue(index, 0, 2)),
    outputBias: 0,
    trainingExamples: 0,
    revision: 0,
    lastLoss: null,
    validationAccuracy: null,
    validationLogLoss: null,
    lastTrainedAt: null,
    lastRetrainedAt: null
  };
}

function stateFromDocument(document) {
  const raw = document?.toObject ? document.toObject() : (document || {});
  const initial = createInitialState();
  const inputWeights = Array.isArray(raw.inputWeights) && raw.inputWeights.length === HIDDEN_SIZE
    && raw.inputWeights.every((row) => Array.isArray(row) && row.length === INPUT_SIZE)
    ? raw.inputWeights.map((row) => row.map((value) => Number(value) || 0))
    : initial.inputWeights;
  const hiddenBiases = Array.isArray(raw.hiddenBiases) && raw.hiddenBiases.length === HIDDEN_SIZE
    ? raw.hiddenBiases.map((value) => Number(value) || 0)
    : initial.hiddenBiases;
  const outputWeights = Array.isArray(raw.outputWeights) && raw.outputWeights.length === HIDDEN_SIZE
    ? raw.outputWeights.map((value) => Number(value) || 0)
    : initial.outputWeights;
  return {
    ...initial,
    ...raw,
    inputWeights,
    hiddenBiases,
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

function forward(features, state) {
  const input = (Array.isArray(features) ? features : []).slice(0, INPUT_SIZE).map((value) => clamp(value));
  while (input.length < INPUT_SIZE) input.push(0);
  const hidden = state.inputWeights.map((weights, index) => Math.tanh(
    weights.reduce((sum, weight, featureIndex) => sum + weight * input[featureIndex], 0) + state.hiddenBiases[index]
  ));
  const logit = hidden.reduce((sum, value, index) => sum + value * state.outputWeights[index], state.outputBias);
  return { probability: sigmoid(logit), input, hidden };
}

function trainOne(features, label, originalState, learningRate = LEARNING_RATE) {
  const state = stateFromDocument(originalState);
  const target = label ? 1 : 0;
  const result = forward(features, state);
  const deltaOutput = result.probability - target;
  const previousOutputWeights = state.outputWeights.slice();

  for (let index = 0; index < HIDDEN_SIZE; index += 1) {
    state.outputWeights[index] = clampWeight(state.outputWeights[index] - learningRate * deltaOutput * result.hidden[index]);
  }
  state.outputBias = clampWeight(state.outputBias - learningRate * deltaOutput);

  for (let hiddenIndex = 0; hiddenIndex < HIDDEN_SIZE; hiddenIndex += 1) {
    const hiddenValue = result.hidden[hiddenIndex];
    const deltaHidden = deltaOutput * previousOutputWeights[hiddenIndex] * (1 - hiddenValue * hiddenValue);
    for (let featureIndex = 0; featureIndex < INPUT_SIZE; featureIndex += 1) {
      state.inputWeights[hiddenIndex][featureIndex] = clampWeight(
        state.inputWeights[hiddenIndex][featureIndex] - learningRate * deltaHidden * result.input[featureIndex]
      );
    }
    state.hiddenBiases[hiddenIndex] = clampWeight(state.hiddenBiases[hiddenIndex] - learningRate * deltaHidden);
  }

  const epsilon = 1e-7;
  const probability = clamp(result.probability, epsilon, 1 - epsilon);
  const loss = -(target * Math.log(probability) + (1 - target) * Math.log(1 - probability));
  return { state, loss, probability: result.probability };
}

function clampWeight(value) {
  return Math.max(-WEIGHT_LIMIT, Math.min(WEIGHT_LIMIT, Number(value) || 0));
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
  return Math.min(500, Math.max(20, Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_MIN_EXAMPLES));
}

async function getModelStatus() {
  const model = await getOrCreateModel();
  const state = stateFromDocument(model);
  const hasValidationMetrics = state.validationAccuracy !== null && state.validationAccuracy !== undefined
    && Number.isFinite(Number(state.validationAccuracy));
  const ready = state.trainingExamples >= minTrainingExamples() && hasValidationMetrics;
  return {
    modelId: MODEL_KEY,
    name: 'HTM Neural Learning Predictor',
    version: MODEL_VERSION,
    architecture: 'Mạng neural truyền thẳng 8 đầu vào · 6 nút ẩn · 1 đầu ra',
    purpose: 'Ước lượng khả năng đạt bài kiểm tra kế tiếp từ tiến độ và kết quả trước đó.',
    state: ready ? 'ready' : state.trainingExamples > 0 ? 'learning' : 'cold-start',
    ready,
    trainingExamples: state.trainingExamples,
    minimumTrainingExamples: minTrainingExamples(),
    validationAccuracy: hasValidationMetrics ? Number(state.validationAccuracy) : null,
    validationLogLoss: state.validationLogLoss !== null && state.validationLogLoss !== undefined && Number.isFinite(Number(state.validationLogLoss)) ? Number(state.validationLogLoss) : null,
    lastTrainedAt: state.lastTrainedAt || null,
    lastRetrainedAt: state.lastRetrainedAt || null,
    revision: state.revision
  };
}

async function trainOnOutcome({ features, label } = {}) {
  const normalized = (Array.isArray(features) ? features : []).slice(0, INPUT_SIZE).map((value) => clamp(value));
  if (normalized.length !== INPUT_SIZE || typeof label !== 'boolean') return { trained: false, reason: 'invalid-training-example' };

  // Deliberately store only anonymous numeric learning features and a pass/fail label.
  await LearningMLExample.create({ features: normalized, label, source: 'school-assessment-outcome' });

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const document = await getOrCreateModel();
    const current = stateFromDocument(document);
    const trained = trainOne(normalized, label, current);
    const result = await LearningMLModel.updateOne(
      { key: MODEL_KEY, revision: current.revision },
      {
        $set: {
          inputWeights: trained.state.inputWeights,
          hiddenBiases: trained.state.hiddenBiases,
          outputWeights: trained.state.outputWeights,
          outputBias: trained.state.outputBias,
          lastLoss: trained.loss,
          lastTrainedAt: new Date()
        },
        $inc: { revision: 1, trainingExamples: 1 }
      }
    );
    if (result.modifiedCount === 1) {
      const updated = await getOrCreateModel();
      const count = Number(updated.trainingExamples || 0);
      if (count >= minTrainingExamples() && (count === minTrainingExamples() || count % 100 === 0)) {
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

function evaluateModel(state, rows) {
  let correct = 0;
  let loss = 0;
  for (const row of rows) {
    const probability = clamp(forward(row.features, state).probability, 1e-7, 1 - 1e-7);
    const target = row.label ? 1 : 0;
    if ((probability >= 0.5) === Boolean(row.label)) correct += 1;
    loss += -(target * Math.log(probability) + (1 - target) * Math.log(1 - probability));
  }
  return { accuracy: rows.length ? correct / rows.length : null, logLoss: rows.length ? loss / rows.length : null };
}

async function retrainModel({ limit = DEFAULT_TRAINING_LIMIT, epochs = DEFAULT_EPOCHS } = {}) {
  const safeLimit = Math.min(5000, Math.max(40, Number(limit) || DEFAULT_TRAINING_LIMIT));
  const safeEpochs = Math.min(40, Math.max(5, Number(epochs) || DEFAULT_EPOCHS));
  const rows = await LearningMLExample.find({ source: 'school-assessment-outcome' })
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();
  rows.reverse();

  if (rows.length < minTrainingExamples()) {
    const error = new Error('Chưa đủ dữ liệu thật để huấn luyện lại mô hình.');
    error.code = 'HTM_ML_NOT_ENOUGH_DATA';
    error.required = minTrainingExamples();
    error.available = rows.length;
    throw error;
  }
  const labels = new Set(rows.map((row) => Boolean(row.label)));
  if (labels.size < 2) {
    const error = new Error('Cần có cả kết quả đạt và chưa đạt để huấn luyện mô hình cân bằng.');
    error.code = 'HTM_ML_NEEDS_BOTH_CLASSES';
    throw error;
  }

  const splitAt = Math.max(1, Math.floor(rows.length * 0.8));
  const trainingRows = rows.slice(0, splitAt);
  const validationRows = rows.slice(splitAt);
  if (!validationRows.length || new Set(trainingRows.map((row) => Boolean(row.label))).size < 2) {
    const error = new Error('Tập dữ liệu chưa đủ đa dạng để đánh giá mô hình.');
    error.code = 'HTM_ML_INVALID_SPLIT';
    throw error;
  }

  let state = createInitialState();
  let lastLoss = null;
  for (let epoch = 0; epoch < safeEpochs; epoch += 1) {
    const ordered = shuffleDeterministically(trainingRows, rows.length + epoch + 1);
    for (const row of ordered) {
      const result = trainOne(row.features, Boolean(row.label), state);
      state = result.state;
      lastLoss = result.loss;
    }
  }

  const metrics = evaluateModel(state, validationRows);
  const current = await getOrCreateModel();
  const revision = Number(current.revision || 0);
  const saved = await LearningMLModel.updateOne(
    { key: MODEL_KEY, revision },
    {
      $set: {
        modelVersion: MODEL_VERSION,
        architecture: 'multilayer-perceptron-8-6-1',
        inputWeights: state.inputWeights,
        hiddenBiases: state.hiddenBiases,
        outputWeights: state.outputWeights,
        outputBias: state.outputBias,
        trainingExamples: rows.length,
        lastLoss,
        validationAccuracy: metrics.accuracy,
        validationLogLoss: metrics.logLoss,
        lastTrainedAt: new Date(),
        lastRetrainedAt: new Date()
      },
      $inc: { revision: 1 }
    }
  );
  if (saved.modifiedCount !== 1) {
    const error = new Error('Mô hình vừa được cập nhật ở một tiến trình khác; hãy thử huấn luyện lại.');
    error.code = 'HTM_ML_REVISION_CONFLICT';
    throw error;
  }

  return getModelStatus();
}

async function predictOutcome({ features } = {}) {
  const status = await getModelStatus();
  if (!status.ready) {
    return {
      ...status,
      passProbability: null,
      learningMode: 'collecting-data',
      message: 'HTM Neural đang tích lũy kết quả học tập thật; chưa đủ dữ liệu để đưa ra dự đoán đáng tin cậy.'
    };
  }
  const model = await LearningMLModel.findOne({ key: MODEL_KEY }).lean();
  const state = stateFromDocument(model);
  const probability = clamp(forward(features, state).probability);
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
  buildLearnerFeatures,
  forward,
  trainOne,
  trainOnOutcome,
  getModelStatus,
  predictOutcome,
  retrainModel
};

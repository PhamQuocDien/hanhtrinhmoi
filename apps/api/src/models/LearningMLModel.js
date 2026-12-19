'use strict';

const mongoose = require('mongoose');

const learningMLModelSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, index: true },
  modelVersion: { type: String, default: '2.0.0' },
  architecture: { type: String, default: 'multilayer-perceptron-8-16-8-1' },
  inputWeights: { type: [[Number]], default: [] },
  hiddenBiases: { type: [Number], default: [] },
  secondLayerWeights: { type: [[Number]], default: [] },
  secondLayerBiases: { type: [Number], default: [] },
  outputWeights: { type: [Number], default: [] },
  outputBias: { type: Number, default: 0 },
  trainingExamples: { type: Number, min: 0, default: 0 },
  revision: { type: Number, min: 0, default: 0 },
  lastLoss: { type: Number, default: null },
  validationAccuracy: { type: Number, min: 0, max: 1, default: null },
  validationLogLoss: { type: Number, min: 0, default: null },
  validationPrecision: { type: Number, min: 0, max: 1, default: null },
  validationRecall: { type: Number, min: 0, max: 1, default: null },
  validationF1: { type: Number, min: 0, max: 1, default: null },
  validationBalancedAccuracy: { type: Number, min: 0, max: 1, default: null },
  lastTrainedAt: { type: Date, default: null },
  lastRetrainedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('LearningMLModel', learningMLModelSchema);

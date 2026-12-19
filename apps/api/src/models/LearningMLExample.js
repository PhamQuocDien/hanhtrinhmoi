'use strict';

const mongoose = require('mongoose');

const learningMLExampleSchema = new mongoose.Schema({
  // Eight normalized learning-history features only. No learner ID, name,
  // email, free-text answer, question text, or account identifier is stored.
  features: {
    type: [{ type: Number, min: 0, max: 1 }],
    required: true,
    validate: {
      validator: (value) => Array.isArray(value) && value.length === 8,
      message: 'ML feature vectors must contain exactly eight normalized values.'
    }
  },
  label: { type: Boolean, required: true },
  source: { type: String, enum: ['school-assessment-outcome'], default: 'school-assessment-outcome' },
  createdAt: { type: Date, default: Date.now, expires: 15552000 }
}, { versionKey: false });

learningMLExampleSchema.index({ createdAt: -1 });
module.exports = mongoose.model('LearningMLExample', learningMLExampleSchema);

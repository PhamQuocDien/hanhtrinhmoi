'use strict';
const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateId: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  learnerName: { type: String, required: true, maxlength: 100 },
  courseId: { type: String, required: true, maxlength: 120 },
  courseTitle: { type: String, required: true, maxlength: 240 },
  skills: { type: [String], default: [] },
  score: { type: Number, min: 0, max: 100, required: true },
  issuedAt: { type: Date, default: Date.now },
  credentialHash: { type: String, required: true, select: false }
}, { timestamps: true, versionKey: false });

certificateSchema.index({ user: 1, courseId: 1 }, { unique: true });
module.exports = mongoose.model('Certificate', certificateSchema);

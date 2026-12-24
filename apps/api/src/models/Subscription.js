'use strict';
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  plan: { type: String, enum: ['free', 'go', 'pro'], default: 'free', index: true },
  status: { type: String, enum: ['active', 'expired', 'canceled'], default: 'active', index: true },
  startsAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: null },
  requestedPlan: { type: String, enum: ['go', 'pro', null], default: null },
  requestStatus: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none', index: true },
  requestNote: { type: String, default: '', maxlength: 500 },
  requestedAt: { type: Date, default: null },
  reviewedAt: { type: Date, default: null },
  reviewedBy: { type: String, default: '' },
  paymentReference: { type: String, default: '', maxlength: 180 },
  aiUsageDay: { type: String, default: '' },
  aiRequestsToday: { type: Number, min: 0, default: 0 }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Subscription', subscriptionSchema);

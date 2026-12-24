'use strict';

const crypto = require('node:crypto');

const ALLOWED_EVENTS = Object.freeze([
  'learning.assessment.completed',
  'learning.tutor.used',
  'learning.ml.retrained'
]);

function safeText(value, max = 80) {
  return String(value ?? '').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, max);
}

function scoreBand(score) {
  const value = Number(score);
  if (!Number.isFinite(value)) return 'unknown';
  if (value < 50) return '0-49';
  if (value < 70) return '50-69';
  if (value < 85) return '70-84';
  return '85-100';
}

function normalizeEvent(eventType, payload = {}, now = new Date()) {
  if (!ALLOWED_EVENTS.includes(eventType)) return null;
  let data = {};

  if (eventType === 'learning.assessment.completed') {
    const grade = Number(payload.grade);
    data = {
      grade: Number.isInteger(grade) && grade >= 1 && grade <= 12 ? grade : null,
      subjectCode: safeText(payload.subjectCode),
      assessmentType: ['lesson', 'chapter', 'midterm', 'final', 'practice'].includes(payload.assessmentType) ? payload.assessmentType : 'unknown',
      scoreBand: scoreBand(payload.score),
      passed: Boolean(payload.passed),
      gradingMode: ['gemini-ai', 'heuristic-fallback', 'objective'].includes(payload.gradingMode) ? payload.gradingMode : 'unknown'
    };
  } else if (eventType === 'learning.tutor.used') {
    const grade = Number(payload.grade);
    data = {
      grade: Number.isInteger(grade) && grade >= 1 && grade <= 12 ? grade : null,
      subjectCode: safeText(payload.subjectCode),
      agentMode: ['gemini-ai', 'knowledge-rag', 'rule-based'].includes(payload.agentMode) ? payload.agentMode : 'unknown',
      toolCount: Math.max(0, Math.min(4, Number(payload.toolCount) || 0)),
      fallback: Boolean(payload.fallback)
    };
  } else if (eventType === 'learning.ml.retrained') {
    data = {
      modelVersion: safeText(payload.modelVersion, 32),
      trainingExamples: Math.max(0, Math.min(5000, Number(payload.trainingExamples) || 0)),
      validationAccuracyBand: Number.isFinite(Number(payload.validationAccuracy))
        ? scoreBand(Number(payload.validationAccuracy) * 100)
        : 'unknown'
    };
  }

  return {
    eventId: crypto.randomUUID(),
    eventType,
    occurredAt: new Date(now).toISOString(),
    source: 'hanh-trinh-moi',
    data
  };
}

function getN8nStatus() {
  let validUrl = false;
  try {
    const parsed = new URL(process.env.N8N_WEBHOOK_URL || '');
    validUrl = parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch (_error) {}
  const secretConfigured = Boolean(process.env.N8N_WEBHOOK_SECRET && process.env.N8N_WEBHOOK_SECRET.length >= 24);
  return {
    enabled: validUrl && secretConfigured,
    webhookConfigured: validUrl,
    secretConfigured,
    delivery: 'best-effort-asynchronous',
    privacy: 'No learner IDs, email addresses, names, answer text, or free-form prompts are sent.'
  };
}

async function emitN8nEvent(eventType, payload = {}) {
  const event = normalizeEvent(eventType, payload);
  if (!event) return { sent: false, reason: 'unsupported-event' };

  const status = getN8nStatus();
  if (!status.enabled) return { sent: false, reason: 'n8n-not-configured' };

  const timeoutMs = Math.min(5000, Math.max(500, Number(process.env.N8N_WEBHOOK_TIMEOUT_MS) || 1800));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(process.env.N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-HTM-Webhook-Secret': process.env.N8N_WEBHOOK_SECRET,
        'Idempotency-Key': event.eventId
      },
      body: JSON.stringify(event),
      signal: controller.signal
    });
    if (!response.ok) return { sent: false, reason: 'http-' + response.status };
    return { sent: true, eventId: event.eventId };
  } finally {
    clearTimeout(timeout);
  }
}

function queueN8nEvent(eventType, payload = {}) {
  void emitN8nEvent(eventType, payload).catch((error) => {
    console.warn('[n8n] Event dispatch failed (' + safeText(eventType, 64) + '): ' + safeText(error?.name || 'error', 40));
  });
}

module.exports = {
  ALLOWED_EVENTS,
  scoreBand,
  normalizeEvent,
  getN8nStatus,
  emitN8nEvent,
  queueN8nEvent
};

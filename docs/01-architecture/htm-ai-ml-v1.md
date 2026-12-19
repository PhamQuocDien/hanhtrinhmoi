# HTM AI / Machine Learning architecture V1

## Purpose

HTM Neural is a private, task-specific learning-outcome predictor for Hanh Trinh Moi. It is not a separately trained large language model. Its current task is to estimate the probability that a learner will pass a future assessment from a compact profile of prior learning outcomes.

## Components

1. **Language assistant** — the existing Gemini-backed tutor and written-answer feedback remain optional. Existing rule-based fallback remains available.
2. **HTM Neural Learning Predictor** — a Node.js multilayer perceptron with 8 normalized inputs, 6 hidden tanh units and one sigmoid output.
3. **MongoDB model registry** — \`LearningMLModel\` stores model weights, revision, training count and validation metrics.
4. **Anonymous training examples** — \`LearningMLExample\` stores only eight numeric features, a pass/fail label and a timestamp. Records expire after 180 days.

## Feature contract

The feature vector is fixed and ordered:

1. Mean score of the learner's latest assessment attempts in the target course.
2. Pass rate in those attempts.
3. Number of prior attempts, normalized to 0–1.
4. Proportion of lessons passed in the target course.
5. Recent score trend.
6. Recency of the latest attempt.
7. Grade normalized to 0–1.
8. Whether the target assessment is a lesson assessment.

No learner identity or free-text content is part of the model feature vector.

## Training and inference

After the backend has calculated and persisted an assessment result, it adds one anonymous labeled example and performs an online gradient update. At the configured minimum sample count, the service performs a time-ordered train/validation split and trains the network from the retained examples. Predictions remain disabled until there are enough examples and validation metrics have been recorded.

The current user-facing prediction is a learning hint, not a score. It does not affect objective grading, teacher review, pass thresholds, prerequisites or lesson unlocking. Model failures are logged and do not invalidate a successfully submitted assessment.

## Administration

- \`GET /api/admin/ai/ml-model\`: authenticated model status and validation metrics.
- \`POST /api/admin/ai/ml-model/retrain\`: retrains the model from retained anonymous examples.
- \`HTM_ML_MIN_TRAINING_EXAMPLES\`: default 40.

## Operational limits

A new installation starts with untrained weights and no training examples. No synthetic or fabricated student records are generated. Model quality must be evaluated on real, sufficiently diverse outcomes before the prediction is treated as useful. This V1 model supports school assessment history; it does not yet train on university career-course submissions or generate lesson content.

## Child-data safeguards

Only minimal numeric learning features and pass/fail labels are retained for ML. The existing application still processes learner accounts and assessment records for core functionality; the training collection is separate and must be included in the platform's applicable privacy notice and retention policy.

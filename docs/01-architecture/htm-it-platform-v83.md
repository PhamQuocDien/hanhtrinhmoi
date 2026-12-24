# Hành Trình Mới · IT Learning Platform V8.3

## Phạm vi nội dung đã rà soát

The current IT catalog contains 9 career groups, 34 courses and 414 lessons. Each existing lesson is enriched by the theory builder in `content/quality/theory-content.js` with 11 structured learning sections:

1. Core concept and mental model
2. Learning outcomes
3. Key terminology and definitions
4. Principles, rules and technical choices
5. Worked example and analysis
6. Guided implementation workflow
7. Quality, testing, performance and safety checks
8. Code lab or subject-specific simulation guidance
9. Easy, applied, advanced and debugging practice
10. Common misconceptions and troubleshooting
11. Self-check and lesson review

The returned theory payload also includes key terms, core principles, a worked-example outline, an assessment blueprint and coverage metadata. It is built from course title, module title, lesson objective, material, example, practice, deliverable and code-exercise metadata. This is generated learning content, not an imported copy of a university textbook or official syllabus.

All course quality and generated theory remain `draft-teacher-review-required`. This release does not automatically approve or activate generated question-bank rows. Teachers must check facts, answer keys, code test cases, scope, difficulty and alignment before publication.

## Practice and assessments

The existing question-bank generator supports multiple choice, true/false, fill-in-the-blank, short answer, essay, code challenge, debugging and design tasks. Course-level/final assessment infrastructure already exists and uses only active, reviewed questions. The learner-facing course flow continues to unlock the final assessment after all course lessons have been completed. Manual-review items do not count as a passed final assessment until grading is complete.

## HTM Brain progress insights

- `GET /api/career/recommendations` reads only the authenticated learner's own career enrollments and assessment sessions.
- Suggestions prioritize a low-scoring lesson, the next sequential lesson, the course final assessment, certificate eligibility and prerequisite-aware courses.
- The career tutor receives a compact progress summary and up to three next-step suggestions in its request-scoped context.
- The recommendation engine is deterministic rule-based guidance, not a trained ML predictor. No fake training data is created.
- Career tutor usage is quota-limited by subscription plan.

## Membership

| Plan | Active IT courses | HTM Brain prompts/day | Skill certificates |
| --- | ---: | ---: | ---: |
| Free | 3 | 5 | 1 |
| Go | 10 | 30 | 10 |
| Pro | 1,000 operational cap | 100 | 1,000 operational cap |

Prices are intentionally unpublished until a payment provider and commercial policy are configured. Go/Pro requests are recorded as pending. An administrator must verify a payment reference and approve the subscription; approval enables a 30-day period. No checkout, card processing, bank transfer callback or automatic payment reconciliation is implemented in this release.

## Skill certificates

Certificates are internal Hành Trình Mới skill records, not university degrees or third-party accreditations. A learner must:
- Be enrolled in the course.
- Complete every lesson in the course.
- Submit and pass the course final assessment after any manual review is complete.
- Stay within the certificate allowance of the current plan.

Certificates have a unique ID and a public verification endpoint. One certificate can be issued per learner/course.

## Subject-specific labs

### Network Lab

`/network-lab.html` contains an allowlisted Cisco-style command simulator for the sample R1–R2–R3 topology. It supports a bounded set of configuration, interface, static-route, routing-protocol, show and ping commands. It does not run Cisco IOS, Packet Tracer or any real router. Dynamic routing commands are instructional state only; the simulator does not implement real OSPF/RIP adjacency or packet forwarding.

### Linux & Assembly Workspace

`/linux-workspace.html` contains a browser-only virtual shell/file system and an editor for x86 NASM Assembly / C++. The shell does not execute arbitrary Linux commands, access a host file system, invoke sudo, create processes or provide a real VM. Code execution is sent to the resource-limited Judge0 runner. The NASM option is offered only if Judge0 advertises a matching runtime; otherwise the page explains why it is unavailable.

## Operational prerequisites and limits

- The production database previously had no learner accounts or assessment outcomes; the ML predictor remains cold-started until real, eligible outcomes are collected and validated.
- Gemini is optional and still requires `GEMINI_API_KEY` in Render. Without it, HTM Brain uses internal BM25 retrieval and bounded local tools.
- The existing question bank contains generated draft rows that are inactive until teacher review; the final exam/certificate path cannot be completed with unapproved questions.
- A real payment gateway is not configured; only manual payment-reference verification is supported.
- NASM execution depends on Judge0's currently advertised runtimes. C++ and other existing code-runner languages remain available under the runner's existing limits.
- Browser end-to-end tests against the live production session were not run by this source change. CI, static checks and unit tests must pass before merge/deployment.

# Interview Evaluation MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first shippable MVP of Interview Evaluation: a Chinese-language AI capability assessment app with candidate-specific questionnaire links, 32-question wizard flow, scoring logic, interviewer-facing result reports, and a simple internal delivery workflow.

**Architecture:** Use a single Next.js application for both candidate-facing and internal reviewer-facing pages. Store assessment instances, responses, and results in PostgreSQL via Prisma, define the questionnaire and scoring rules in typed config modules, and compute scores server-side so interviewer reports are deterministic and auditable.

**Tech Stack:** Next.js 15 + TypeScript + App Router, Tailwind CSS, Prisma + PostgreSQL, Zod, Vitest, React Testing Library, Playwright

---

## File Structure

**Create:**
- `next.config.ts`
- `tsconfig.json`
- `postcss.config.mjs`
- `tailwind.config.ts`
- `prisma/schema.prisma`
- `prisma/seed.ts`
- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/app/page.tsx`
- `src/app/assessment/[token]/page.tsx`
- `src/app/assessment/[token]/complete/page.tsx`
- `src/app/reports/[assessmentId]/page.tsx`
- `src/app/admin/candidates/page.tsx`
- `src/app/api/assessments/[token]/submit/route.ts`
- `src/app/api/admin/assessments/create/route.ts`
- `src/app/api/admin/assessments/[assessmentId]/notify/route.ts`
- `src/components/assessment/assessment-shell.tsx`
- `src/components/assessment/question-card.tsx`
- `src/components/assessment/progress-header.tsx`
- `src/components/assessment/stage-transition.tsx`
- `src/components/report/report-summary.tsx`
- `src/components/report/dimension-grid.tsx`
- `src/components/report/risk-tags.tsx`
- `src/components/report/follow-up-prompts.tsx`
- `src/components/admin/candidate-table.tsx`
- `src/components/ui/app-frame.tsx`
- `src/lib/db.ts`
- `src/lib/questions/question-bank.ts`
- `src/lib/questions/question-types.ts`
- `src/lib/scoring/score-assessment.ts`
- `src/lib/scoring/classify-level.ts`
- `src/lib/scoring/critical-risks.ts`
- `src/lib/scoring/confidence.ts`
- `src/lib/reports/build-report.ts`
- `src/lib/notifications/notify-reviewer.ts`
- `src/lib/assessment/create-assessment.ts`
- `src/lib/assessment/get-assessment-by-token.ts`
- `src/lib/assessment/save-response-set.ts`
- `src/lib/assessment/status.ts`
- `src/lib/copy/levels.ts`
- `src/lib/copy/follow-up-prompts.ts`
- `src/lib/validation/assessment.ts`
- `src/tests/unit/scoring/score-assessment.test.ts`
- `src/tests/unit/scoring/classify-level.test.ts`
- `src/tests/unit/reports/build-report.test.ts`
- `src/tests/unit/questions/question-bank.test.ts`
- `src/tests/integration/assessment-submit.test.ts`
- `src/tests/e2e/candidate-flow.spec.ts`
- `src/tests/e2e/interviewer-report.spec.ts`

**Modify:**
- `package.json`
- `.gitignore`

## 1. Foundation Setup

**Files:**
- Modify: `package.json`
- Modify: `.gitignore`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/app/page.tsx`

- [ ] **1.1 Add the web app dependencies and scripts to `package.json`**

Add runtime dependencies for `next`, `react`, `react-dom`, `zod`, `@prisma/client`, and dev dependencies for `typescript`, `tailwindcss`, `prisma`, `vitest`, `@testing-library/react`, `@playwright/test`, and related tooling.

- [ ] **1.2 Update `.gitignore` for Next.js and Prisma artifacts**

Add entries for `.next/`, `coverage/`, `playwright-report/`, `test-results/`, and local database artifacts generated for development.

- [ ] **1.3 Create the base Next.js and Tailwind config files**

Create `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, and `tailwind.config.ts` with a minimal App Router-compatible setup.

- [ ] **1.4 Create the root app shell and global styling**

Create `src/app/layout.tsx` and `src/app/globals.css` with a Google-inspired light visual system: neutral surfaces, blue accents, rounded cards, strong spacing, and restrained motion tokens.

- [ ] **1.5 Create a temporary home page**

Create `src/app/page.tsx` that explains the MVP has two entry paths: candidate questionnaire links and internal reviewer result pages.

- [ ] **1.6 Install dependencies and verify the app boots**

Run: `npm install`

Expected: dependencies install successfully and `package-lock.json` updates.

- [ ] **1.7 Run the dev server once to verify App Router wiring**

Run: `npm run dev`

Expected: Next.js starts without config or TypeScript bootstrap errors.

## 2. Persistence and Assessment Lifecycle

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `src/lib/db.ts`
- Create: `src/lib/assessment/create-assessment.ts`
- Create: `src/lib/assessment/get-assessment-by-token.ts`
- Create: `src/lib/assessment/save-response-set.ts`
- Create: `src/lib/assessment/status.ts`
- Create: `src/lib/validation/assessment.ts`
- Create: `src/app/api/admin/assessments/create/route.ts`

- [ ] **2.1 Define the Prisma data model**

Create `prisma/schema.prisma` with tables/models for `Candidate`, `Assessment`, `AssessmentResponse`, and `AssessmentResult`.

- [ ] **2.2 Add explicit assessment lifecycle states**

Define status values for `NOT_STARTED`, `IN_PROGRESS`, and `COMPLETED` in both Prisma and `src/lib/assessment/status.ts`.

- [ ] **2.3 Create the Prisma client wrapper**

Create `src/lib/db.ts` with the standard singleton Prisma client pattern for Next.js.

- [ ] **2.4 Add Zod validation for assessment payloads**

Create `src/lib/validation/assessment.ts` to validate submission payloads, question ids, and selected options.

- [ ] **2.5 Build the server helper for candidate-specific assessment creation**

Create `src/lib/assessment/create-assessment.ts` and `src/app/api/admin/assessments/create/route.ts` to generate an assessment instance with a unique tokenized access path.

- [ ] **2.6 Build the server helper for token lookup**

Create `src/lib/assessment/get-assessment-by-token.ts` so candidate pages can load questionnaire context safely from the token route.

- [ ] **2.7 Build the server helper for saving response sets**

Create `src/lib/assessment/save-response-set.ts` to persist all 32 answers and transition the assessment to `COMPLETED`.

- [ ] **2.8 Add a seed script with demo candidates**

Create `prisma/seed.ts` with a few mock candidates and assessment records for UI work and QA.

- [ ] **2.9 Run Prisma migration and seed**

Run: `npx prisma migrate dev --name init_assessment_mvp`

Expected: migration succeeds against the configured local PostgreSQL database.

- [ ] **2.10 Run the seed script**

Run: `npx prisma db seed`

Expected: demo candidates and assessment records are available for local testing.

## 3. Question Bank and Scoring Engine

**Files:**
- Create: `src/lib/questions/question-types.ts`
- Create: `src/lib/questions/question-bank.ts`
- Create: `src/lib/scoring/score-assessment.ts`
- Create: `src/lib/scoring/classify-level.ts`
- Create: `src/lib/scoring/critical-risks.ts`
- Create: `src/lib/scoring/confidence.ts`
- Create: `src/lib/copy/levels.ts`
- Create: `src/tests/unit/questions/question-bank.test.ts`
- Create: `src/tests/unit/scoring/score-assessment.test.ts`
- Create: `src/tests/unit/scoring/classify-level.test.ts`

- [ ] **3.1 Define question and scoring types**

Create `src/lib/questions/question-types.ts` with typed definitions for dimensions, option scores, critical-question flags, and primary/secondary dimension weights.

- [ ] **3.2 Write the 32-question bank scaffold**

Create `src/lib/questions/question-bank.ts` with 32 placeholder question objects grouped into four 8-question stages: interest, cognition, application, and creation.

- [ ] **3.3 Include cognition questions for foundational AI literacy**

Make sure the cognition stage includes questions covering mainstream AI concepts such as Codex, Gemini, agent, skills, and AGENTS.md in a comprehension-oriented way rather than a trivia format.

- [ ] **3.4 Write the failing unit test for question bank completeness**

Add a test in `src/tests/unit/questions/question-bank.test.ts` asserting there are exactly 32 questions, 8 per dimension, and every question has 4 options.

- [ ] **3.5 Run the question bank unit test and confirm it fails first**

Run: `npm run test -- question-bank`

Expected: FAIL until `question-bank.ts` satisfies the schema.

- [ ] **3.6 Implement weighted scoring**

Create `src/lib/scoring/score-assessment.ts` to compute raw and weighted dimension scores from saved responses.

- [ ] **3.7 Implement five-level maturity classification**

Create `src/lib/scoring/classify-level.ts` and `src/lib/copy/levels.ts` to map weighted outcomes to `AI观察者 / AI尝试者 / AI使用者 / AI协作者 / AI原住民`.

- [ ] **3.8 Implement critical-risk detection and confidence scoring**

Create `src/lib/scoring/critical-risks.ts` and `src/lib/scoring/confidence.ts` to flag weak verification patterns and compute an interviewer-friendly confidence signal.

- [ ] **3.9 Write the failing scoring tests**

Add unit tests in `src/tests/unit/scoring/score-assessment.test.ts` and `src/tests/unit/scoring/classify-level.test.ts` covering balanced performers, weak-dimension downgrades, and critical-risk downgrades.

- [ ] **3.10 Run the scoring tests and make them pass**

Run: `npm run test -- scoring`

Expected: PASS with deterministic outputs for all planned scenarios.

## 4. Candidate Questionnaire Experience

**Files:**
- Create: `src/app/assessment/[token]/page.tsx`
- Create: `src/app/assessment/[token]/complete/page.tsx`
- Create: `src/components/assessment/assessment-shell.tsx`
- Create: `src/components/assessment/question-card.tsx`
- Create: `src/components/assessment/progress-header.tsx`
- Create: `src/components/assessment/stage-transition.tsx`
- Create: `src/app/api/assessments/[token]/submit/route.ts`
- Create: `src/tests/integration/assessment-submit.test.ts`
- Create: `src/tests/e2e/candidate-flow.spec.ts`

- [ ] **4.1 Write the failing integration test for candidate submission**

Create `src/tests/integration/assessment-submit.test.ts` covering a valid 32-answer submission, invalid payload rejection, and completed-status persistence.

- [ ] **4.2 Run the integration test and confirm it fails first**

Run: `npm run test -- assessment-submit`

Expected: FAIL because the submission route and persistence logic do not exist yet.

- [ ] **4.3 Build the candidate assessment route**

Create `src/app/assessment/[token]/page.tsx` to load the assessment instance, question bank, and stage metadata.

- [ ] **4.4 Build the questionnaire UI shell**

Create `src/components/assessment/assessment-shell.tsx` and `src/components/assessment/progress-header.tsx` to show current question index, stage label, total progress, and estimated time remaining.

- [ ] **4.5 Build the question card and auto-advance behavior**

Create `src/components/assessment/question-card.tsx` so clicking an option selects it and advances to the next question with a subtle transition.

- [ ] **4.6 Build dimension stage transitions**

Create `src/components/assessment/stage-transition.tsx` so candidates get a short visual reset after each 8-question block.

- [ ] **4.7 Implement the submission API route**

Create `src/app/api/assessments/[token]/submit/route.ts` to validate the payload, save responses, compute results, and persist the generated interviewer report data.

- [ ] **4.8 Create the candidate completion page**

Create `src/app/assessment/[token]/complete/page.tsx` with a short Chinese confirmation state after successful submission.

- [ ] **4.9 Write the end-to-end candidate flow test**

Create `src/tests/e2e/candidate-flow.spec.ts` covering token access, 32-question completion, and redirect to the completion page.

- [ ] **4.10 Run candidate experience tests**

Run: `npm run test -- assessment-submit`

Expected: PASS for the integration route coverage.

- [ ] **4.11 Run the candidate E2E test**

Run: `npx playwright test src/tests/e2e/candidate-flow.spec.ts`

Expected: PASS for the core candidate flow.

## 5. Interviewer Report and Internal Workflow

**Files:**
- Create: `src/app/reports/[assessmentId]/page.tsx`
- Create: `src/app/admin/candidates/page.tsx`
- Create: `src/components/report/report-summary.tsx`
- Create: `src/components/report/dimension-grid.tsx`
- Create: `src/components/report/risk-tags.tsx`
- Create: `src/components/report/follow-up-prompts.tsx`
- Create: `src/components/admin/candidate-table.tsx`
- Create: `src/lib/reports/build-report.ts`
- Create: `src/lib/copy/follow-up-prompts.ts`
- Create: `src/lib/notifications/notify-reviewer.ts`
- Create: `src/app/api/admin/assessments/[assessmentId]/notify/route.ts`
- Create: `src/tests/unit/reports/build-report.test.ts`
- Create: `src/tests/e2e/interviewer-report.spec.ts`

- [ ] **5.1 Write the failing report builder unit test**

Create `src/tests/unit/reports/build-report.test.ts` asserting that the generated report includes judgment summary, maturity level, confidence, four dimension summaries, risk markers, and follow-up prompts.

- [ ] **5.2 Run the report builder test and confirm it fails first**

Run: `npm run test -- build-report`

Expected: FAIL because report composition logic does not yet exist.

- [ ] **5.3 Implement report composition logic**

Create `src/lib/reports/build-report.ts` to convert scoring outputs into the interviewer-facing result model.

- [ ] **5.4 Add interviewer follow-up prompt copy**

Create `src/lib/copy/follow-up-prompts.ts` with reusable Chinese follow-up prompts keyed by weak dimensions and risk markers.

- [ ] **5.5 Build the report summary components**

Create `src/components/report/report-summary.tsx`, `dimension-grid.tsx`, `risk-tags.tsx`, and `follow-up-prompts.tsx` to match the approved “judgment-first” report structure.

- [ ] **5.6 Build the interviewer report route**

Create `src/app/reports/[assessmentId]/page.tsx` to load a completed result and render the summary, level, confidence, dimensions, follow-up prompts, and risk markers.

- [ ] **5.7 Build the internal candidate list page**

Create `src/app/admin/candidates/page.tsx` and `src/components/admin/candidate-table.tsx` so internal users can view candidate status and navigate to finished reports.

- [ ] **5.8 Implement a simple reviewer notification adapter**

Create `src/lib/notifications/notify-reviewer.ts` and `src/app/api/admin/assessments/[assessmentId]/notify/route.ts` with a first-release stub or simple transport for “result ready” notifications.

- [ ] **5.9 Write the interviewer report E2E test**

Create `src/tests/e2e/interviewer-report.spec.ts` covering report page rendering and internal navigation from the candidate list.

- [ ] **5.10 Run report tests**

Run: `npm run test -- build-report`

Expected: PASS for report composition coverage.

- [ ] **5.11 Run the interviewer E2E test**

Run: `npx playwright test src/tests/e2e/interviewer-report.spec.ts`

Expected: PASS for internal report access and display.

## 6. Polish, Validation, and Handoff

**Files:**
- Modify: `package.json`
- Review: `docs/superpowers/specs/2026-04-03-interview-evaluation-design.md`
- Review: `openspec/changes/design-ai-capability-assessment/tasks.md`

- [ ] **6.1 Add convenience scripts for testing and Prisma workflows**

Update `package.json` with scripts for `dev`, `build`, `test`, `test:e2e`, `prisma:migrate`, and `seed`.

- [ ] **6.2 Run the full unit and integration suite**

Run: `npm run test`

Expected: PASS for question bank, scoring, report building, and submission route coverage.

- [ ] **6.3 Run the full E2E suite**

Run: `npm run test:e2e`

Expected: PASS for candidate flow and interviewer report flow.

- [ ] **6.4 Run the production build**

Run: `npm run build`

Expected: PASS with no TypeScript or Next.js build errors.

- [ ] **6.5 Review the app against the approved design spec**

Verify the implementation still matches `docs/superpowers/specs/2026-04-03-interview-evaluation-design.md`, especially on Chinese copy, 32-question flow, cognition coverage, and the judgment-first result page.

- [ ] **6.6 Update the OpenSpec task checklist as implementation progresses**

Mirror completed implementation milestones back into `openspec/changes/design-ai-capability-assessment/tasks.md`.

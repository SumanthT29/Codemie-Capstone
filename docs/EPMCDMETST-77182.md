# EPMCDMETST-77182 — Quiz App Enhancements (Content, Accessibility & Quality Baseline)

> Status: **DRAFT v1**

## Purpose
Document the implemented/verified behaviors for the Quiz App and define the functional + non-functional baseline for content loading/validation, accessibility, and quality (tests/CI).

## Scope
### In scope
- Multiple-choice quiz experience (single question at a time)
- Question loading from JSON and runtime validation
- Accessibility baseline (keyboard usability, ARIA)
- Quality baseline (unit + E2E tests, CI build)

### Out of scope
- Backend services / authentication
- Question authoring UI (questions are static JSON)
- User accounts or server-side persistence

## Repo locations (verified)
- App: `quiz-app/`
- Quiz logic: `quiz-app/src/quiz.ts`
- App bootstrap: `quiz-app/src/main.ts`
- Question dataset: `quiz-app/public/questions.json`
- Unit/flow tests: `quiz-app/test/quiz.test.ts`
- E2E tests: `quiz-app/tests/e2e/quiz.spec.ts`
- CI workflow: `.github/workflows/ci.yml`

## Functional requirements (verified against code)
### FR-1 Quiz flow
- The app displays one question at a time.
- Question order is shuffled on each new run.
- The UI shows the current position: **“Question X of N”**.

### FR-2 Answering and feedback
- User selects exactly one option.
- After selection:
  - options are locked (disabled)
  - correct option is highlighted as correct
  - if the user selected the wrong option, the selected option is marked wrong

### FR-3 Progress indicator
- A progress bar is displayed and exposes accessibility attributes:
  - `role="progressbar"`
  - `aria-valuemin`, `aria-valuemax`, `aria-valuenow`

### FR-4 Results and replay
- After the last question, a result screen is shown with:
  - final score (`correct / total`)
  - a summary message
  - best score (if available)
- A **Play again** action restarts the quiz and reshuffles questions.

### FR-5 Best score persistence
- Best score is stored in `localStorage` under key `quiz-best`.
- If `localStorage` access fails (blocked/unavailable), the app continues without crashing; best score is simply not saved.

### FR-6 Question loading and validation
- Questions are fetched from `/questions.json`.
- Error handling includes:
  - network errors → user-friendly message
  - non-OK HTTP response → includes HTTP status
  - invalid JSON → user-friendly message
  - invalid schema → user-friendly message

Data shape enforced at runtime:
```json
[
  {
    "text": "Question text",
    "options": ["A", "B", "C"],
    "answer": 1
  }
]
```
Rules:
- top-level must be an array
- `text` is a non-empty string
- `options` is a non-empty array of non-empty strings
- `answer` is an integer index in range `[0, options.length)`

## Accessibility requirements (baseline)
- Quiz options are native buttons and keyboard accessible.
- The current question heading is focused after question render to support keyboard/screen-reader navigation.
- Load errors are displayed in an element with `role="alert"`.

## Quality baseline
### Unit/flow tests (Vitest)
- Validate question loading behavior and core flow logic.

Run:
```bash
cd quiz-app
npm test
```

### E2E tests (Playwright)
- Browser-level verification of quiz behavior.

Run:
```bash
cd quiz-app
npx playwright install chromium
npm run test:e2e
```

### CI
- Build executes on PRs and feature branches (see `.github/workflows/ci.yml`).

## Local runbook
```bash
cd quiz-app
npm install
npm start
```

## Troubleshooting
- **ES modules don’t work on `file://`**: use `npm start` or `npm run preview`.
- **Playwright browser missing**: run `npx playwright install chromium`.
- **Best score not persisting**: storage may be blocked; app should still work.

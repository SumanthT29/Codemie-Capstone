# Implementation Plan: Quiz App (HTML + TypeScript)

**Jira project:** EPMCDMETST
**Status:** Draft
**Stack:** HTML, CSS, TypeScript (strict), no framework, `localStorage`

## 1. Goal
Build a small multiple-choice quiz that shuffles questions, gives instant
right/wrong feedback, shows progress, and saves the best score locally.

## 2. Scope
**In scope:** question flow, scoring, progress bar, result screen, best score
persistence, restart.
**Out of scope (future):** timer, categories, remote question loading, accounts.

## 3. Work breakdown and Jira mapping

| ID | Jira type | Key (placeholder) | Summary | Parent |
|----|-----------|-------------------|---------|--------|
| E1 | Epic | EPMCDMETST-E1 | Quiz App (HTML + TypeScript) | - |
| S1 | Story | EPMCDMETST-S1 | Project scaffolding and tooling | E1 |
| S1-T1 | Sub-task | EPMCDMETST-S1T1 | Init package.json, tsconfig.json, folder structure | S1 |
| S1-T2 | Sub-task | EPMCDMETST-S1T2 | Create index.html with base styles and build/serve scripts | S1 |
| S2 | Story | EPMCDMETST-S2 | Quiz core logic and question rendering | E1 |
| S2-T1 | Sub-task | EPMCDMETST-S2T1 | Define types, question data, shuffle, and state handling | S2 |
| S2-T2 | Sub-task | EPMCDMETST-S2T2 | Render question, options, feedback, and progress bar | S2 |
| S3 | Story | EPMCDMETST-S3 | Results, persistence, and polish | E1 |
| S3-T1 | Sub-task | EPMCDMETST-S3T1 | Result screen, best score in localStorage, restart | S3 |
| S3-T2 | Sub-task | EPMCDMETST-S3T2 | README, manual test checklist, accessibility pass | S3 |

### Acceptance criteria
**S1**
- `npm install && npm run build` succeeds with zero TypeScript errors.
- `npm start` serves the app over HTTP.

**S2**
- Questions appear in random order on each run.
- After answering, the correct option is green, a wrong pick is red, and the options are locked.
- The progress bar and "Question X of N" update correctly.

**S3**
- The result screen shows the score, a message, and the best score.
- The best score survives a page reload.
- "Play again" reshuffles and resets the score.

## 4. PR plan

| PR | Branch | Covers | Jira | Depends on |
|----|--------|--------|------|------------|
| PR-1 | `feature/EPMCDMETST-S1-scaffolding` | package.json, tsconfig, index.html, scripts | S1, S1-T1, S1-T2 | - |
| PR-2 | `feature/EPMCDMETST-S2-quiz-core` | types, data, shuffle, state, question rendering | S2, S2-T1, S2-T2 | PR-1 |
| PR-3 | `feature/EPMCDMETST-S3-results` | result screen, localStorage, restart, README | S3, S3-T1, S3-T2 | PR-2 |

**Conventions**
- Commit format: `feat(EPMCDMETST-S2T1): add shuffle helper`.
- PR title: `[EPMCDMETST-S2] Quiz core logic and rendering`.
- Squash-merge into `main`, then move the Story and its Sub-tasks to Done.
- Keep each PR under about 300 changed lines.

**PR checklist**
- [ ] `npm run build` passes with no TS errors
- [ ] Manually tested in Chrome and Firefox
- [ ] Acceptance criteria for the Story are met
- [ ] Jira keys appear in the branch name, commits, and PR title

## 5. Risks and notes
| Risk | Mitigation |
|------|------------|
| ES modules fail on `file://` | Always serve over HTTP (`npm start`) |
| Jira "Epic Name" field is not on the create screen | Get the `customfield_XXXXX` id from an admin or `createmeta`; see section 6 |
| `localStorage` unavailable (private mode) | Wrap access in try/catch and fall back to no persistence |

## 6. Jira creation notes
- The Epic needs **Epic Name** (`customfield_XXXXX`, plain string) if the project is company-managed.
- Link Stories to the Epic with `parent: { key: "<EPIC-KEY>" }` on newer Jira Cloud, or with the `Epic Link` field on older setups.
- Link Sub-tasks to their Story with `parent: { key: "<STORY-KEY>" }`.
- Creation order: Epic, then Stories, then Sub-tasks.
- After creation, replace the placeholder keys in section 3 with the real keys.

## 7. Definition of Done
- Code merged to `main` through a reviewed PR.
- Build is clean and acceptance criteria are verified.
- README documents setup and run steps.
- Jira issues are transitioned to Done.
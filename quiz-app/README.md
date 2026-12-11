# TypeScript Quiz

Small multiple-choice quiz: shuffled questions, instant right/wrong feedback,
progress bar, result screen and a best score saved in `localStorage`.

## Setup and run

```bash
npm install
npm start        # dev server over HTTP (ES modules do not work on file://)
npm run build    # type-check (strict) and production build into dist/
npm test         # functional tests for quiz flow and question loading
npm run test:e2e # Playwright browser tests
npm run preview  # serve the production build
```

If Playwright browsers are not installed yet, run `npx playwright install chromium`.

## Manual test checklist

- [ ] `npm run build` finishes with zero TypeScript errors
- [ ] Question order differs between page reloads
- [ ] After answering: correct option green, wrong pick red, options locked
- [ ] "Question X of N" and the progress bar advance
- [ ] Result screen shows score, message and best score
- [ ] Best score survives a page reload
- [ ] "Play again" reshuffles and resets the score
- [ ] Works with localStorage blocked (best score simply isn't saved)
- [ ] Keyboard only: Tab to options, Enter/Space to answer, focus lands on the new heading

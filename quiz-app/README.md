# TypeScript Quiz

Multiple-choice quiz built with HTML, CSS and strict TypeScript (no framework).
Questions are shuffled, answers get instant feedback, and the best score is saved in `localStorage`.

## Setup and run

```bash
npm install
npm run build   # type-check (tsc) and production build
npm start       # serve over HTTP (ES modules do not work on file://)
```

`npm run dev` starts the same server without exposing it on the network.

## Manual test checklist

- [ ] `npm install && npm run build` finishes with zero TypeScript errors
- [ ] `npm start` serves the app; it loads in Chrome and Firefox
- [ ] Question order differs between page reloads
- [ ] After answering: correct option is green, a wrong pick is red, options are locked
- [ ] "Question X of N" and the progress bar advance after each answer
- [ ] Result screen shows score, message and best score
- [ ] Best score survives a page reload
- [ ] "Play again" reshuffles and resets the score
- [ ] Quiz works with `localStorage` blocked (no persistence, no errors)
- [ ] Whole quiz is playable with the keyboard only; focus ring is visible

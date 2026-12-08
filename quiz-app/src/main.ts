interface Question {
  text: string;
  options: string[];
  answer: number; // index of the correct option
}

interface State {
  current: number;
  score: number;
  selected: number | null;
  finished: boolean;
}

const QUESTIONS: Question[] = [
  { text: "Which language does TypeScript compile to?", options: ["Java", "JavaScript", "C#", "Python"], answer: 1 },
  { text: "Which HTML tag is used for the largest heading?", options: ["<h6>", "<head>", "<h1>", "<header>"], answer: 2 },
  { text: "What does CSS stand for?", options: ["Computer Style Sheets", "Creative Style System", "Cascading Style Sheets", "Colorful Style Sheets"], answer: 2 },
  { text: "Which TypeScript keyword declares an object shape?", options: ["interface", "struct", "shape", "object"], answer: 0 },
  { text: "Which method adds an item to the end of an array?", options: ["shift()", "push()", "pop()", "unshift()"], answer: 1 },
  { text: "Which storage persists after the browser is closed?", options: ["sessionStorage", "localStorage", "memory", "cookies without expiry"], answer: 1 },
];

const BEST_KEY = "quiz-best";
const root = document.getElementById("quiz") as HTMLDivElement;

let deck: Question[] = shuffle(QUESTIONS);
let state: State = initialState();

function initialState(): State {
  return { current: 0, score: 0, selected: null, finished: false };
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text = ""
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function getBest(): number {
  try {
    const value = Number(localStorage.getItem(BEST_KEY) ?? 0);
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0; // storage unavailable (e.g. private mode)
  }
}

function saveBest(score: number): void {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // ignore: persistence is optional
  }
}

function choose(index: number): void {
  if (state.selected !== null) return; // already answered
  state.selected = index;
  if (index === deck[state.current].answer) state.score++;
  render();
}

function next(): void {
  state.selected = null;
  state.current++;
  if (state.current >= deck.length) {
    state.finished = true;
    if (state.score > getBest()) {
      saveBest(state.score);
    }
  }
  render();
}

function restart(): void {
  deck = shuffle(QUESTIONS);
  state = initialState();
  render();
}

function renderQuestion(): void {
  const q = deck[state.current];

  // progress bar
  const progress = el("div", "progress");
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", "Quiz progress");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", String(deck.length));
  progress.setAttribute("aria-valuenow", String(state.current));
  const bar = el("div");
  bar.style.width = `${(state.current / deck.length) * 100}%`;
  progress.appendChild(bar);

  // meta line
  const meta = el("div", "meta");
  meta.append(
    el("span", "", `Question ${state.current + 1} of ${deck.length}`),
    el("span", "", `Score: ${state.score}`)
  );

  const title = el("h2", "", q.text);
  title.tabIndex = -1;

  const options = el("div");
  q.options.forEach((opt, i) => {
    const btn = el("button", "option", opt);
    if (state.selected !== null) {
      btn.disabled = true;
      // non-color cue so feedback is not conveyed by color alone
      if (i === q.answer) {
        btn.classList.add("correct");
        btn.textContent = `✓ ${opt} (correct)`;
      } else if (i === state.selected) {
        btn.classList.add("wrong");
        btn.textContent = `✗ ${opt} (your answer)`;
      }
    }
    btn.addEventListener("click", () => choose(i));
    options.appendChild(btn);
  });

  root.append(progress, meta, title, options);

  if (state.selected !== null) {
    const isLast = state.current === deck.length - 1;
    const nextBtn = el("button", "primary", isLast ? "Finish" : "Next →");
    nextBtn.addEventListener("click", next);
    root.appendChild(nextBtn);
  }
}

function renderResult(): void {
  const wrap = el("div", "result");
  const pct = Math.round((state.score / deck.length) * 100);
  const message =
    pct === 100 ? "Perfect! 🏆" : pct >= 60 ? "Nice work! 👍" : "Keep practicing! 💪";

  const restartBtn = el("button", "primary", "Play again");
  restartBtn.addEventListener("click", restart);

  wrap.append(
    el("h2", "", "Quiz complete"),
    el("div", "score", `${state.score} / ${deck.length}`),
    el("p", "", message),
    el("p", "", `Best score: ${getBest()} / ${deck.length}`),
    restartBtn
  );
  root.appendChild(wrap);
}

function render(): void {
  root.innerHTML = "";
  if (state.finished) renderResult();
  else renderQuestion();
  root.querySelector<HTMLElement>("h2")?.focus();
}

render();
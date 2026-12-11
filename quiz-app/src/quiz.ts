export interface Question {
  text: string;
  options: string[];
  answer: number;
}

interface State {
  current: number;
  score: number;
  selected: number | null;
  finished: boolean;
}

const BEST_KEY = "quiz-best";

export async function loadQuestions(
  url: string,
  fetcher: typeof fetch = fetch
): Promise<Question[]> {
  let response: Response;
  try {
    response = await fetcher(url);
  } catch (error) {
    const detail = error instanceof Error ? `: ${error.message}` : "";
    throw new Error(`Could not load quiz questions${detail}.`);
  }

  if (!response.ok) {
    throw new Error(`Could not load quiz questions (HTTP ${response.status}).`);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("Quiz questions file contains malformed JSON.");
  }

  return validateQuestions(data);
}

function validateQuestions(data: unknown): Question[] {
  if (!Array.isArray(data)) {
    throw new Error("Quiz questions must be a JSON array.");
  }

  return data.map((item: unknown, index: number) => {
    const number = index + 1;
    if (!isRecord(item)) {
      throw new Error(`Question ${number} must be an object.`);
    }

    const text = item.text;
    if (typeof text !== "string" || text.trim() === "") {
      throw new Error(`Question ${number} must have non-empty text.`);
    }
    if (!Array.isArray(item.options) || item.options.length === 0) {
      throw new Error(`Question ${number} must have non-empty string options.`);
    }
    const options: string[] = [];
    for (const option of item.options) {
      if (typeof option !== "string" || option.trim() === "") {
        throw new Error(`Question ${number} must have non-empty string options.`);
      }
      options.push(option);
    }

    const answer = item.answer;
    if (
      typeof answer !== "number" ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= options.length
    ) {
      throw new Error(`Question ${number} has an invalid answer index.`);
    }

    return { text, options, answer };
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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
    return 0;
  }
}

function saveBest(score: number): void {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Best-score persistence is optional when storage is unavailable.
  }
}

export function startQuiz(root: HTMLElement, questions: Question[]): void {
  let deck = shuffle(questions);
  let state = initialState();

  function choose(index: number): void {
    if (state.selected !== null || !Number.isInteger(index)) return;
    const question = deck[state.current];
    if (!question || index < 0 || index >= question.options.length) return;

    state.selected = index;
    if (index === question.answer) state.score++;
    render();
  }

  function next(): void {
    if (state.selected === null) return;
    state.selected = null;
    state.current++;
    if (state.current >= deck.length) {
      state.finished = true;
      if (state.score > getBest()) saveBest(state.score);
    }
    render();
  }

  function restart(): void {
    deck = shuffle(questions);
    state = initialState();
    render();
  }

  function renderQuestion(): void {
    const question = deck[state.current];
    if (!question) {
      state.finished = true;
      renderResult();
      return;
    }

    const progress = el("div", "progress");
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-label", "Quiz progress");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", String(deck.length));
    progress.setAttribute("aria-valuenow", String(state.current));
    const bar = el("div");
    bar.style.width = `${(state.current / deck.length) * 100}%`;
    progress.appendChild(bar);

    const meta = el("div", "meta");
    meta.append(
      el("span", "", `Question ${state.current + 1} of ${deck.length}`),
      el("span", "", `Score: ${state.score}`)
    );

    const title = el("h2", "", question.text);
    title.tabIndex = -1;

    const options = el("div");
    question.options.forEach((option, index) => {
      const button = el("button", "option", option);
      if (state.selected !== null) {
        button.disabled = true;
        if (index === question.answer) {
          button.classList.add("correct");
          button.textContent = `✓ ${option} (correct)`;
        } else if (index === state.selected) {
          button.classList.add("wrong");
          button.textContent = `✗ ${option} (your answer)`;
        }
      }
      button.addEventListener("click", () => choose(index));
      options.appendChild(button);
    });

    root.append(progress, meta, title, options);

    if (state.selected !== null) {
      const isLast = state.current === deck.length - 1;
      const nextButton = el("button", "primary", isLast ? "Finish" : "Next →");
      nextButton.addEventListener("click", next);
      root.appendChild(nextButton);
    }
  }

  function renderResult(): void {
    const wrap = el("div", "result");
    const percentage = deck.length === 0 ? 0 : Math.round((state.score / deck.length) * 100);
    const message =
      deck.length === 0
        ? "No questions are available."
        : percentage === 100
          ? "Perfect! 🏆"
          : percentage >= 60
            ? "Nice work! 👍"
            : "Keep practicing! 💪";

    const restartButton = el("button", "primary", "Play again");
    restartButton.addEventListener("click", restart);

    wrap.append(
      el("h2", "", "Quiz complete"),
      el("div", "score", `${state.score} / ${deck.length}`),
      el("p", "", message),
      el("p", "", `Best score: ${getBest()} / ${deck.length}`),
      restartButton
    );
    root.appendChild(wrap);
  }

  function render(): void {
    root.replaceChildren();
    if (state.finished) renderResult();
    else renderQuestion();
    root.querySelector<HTMLElement>("h2")?.focus();
  }

  render();
}

export function renderLoadError(root: HTMLElement, error: unknown): void {
  root.replaceChildren();
  const message =
    error instanceof Error ? error.message : "Could not load quiz questions.";
  root.appendChild(el("p", "error", message));
  root.lastElementChild?.setAttribute("role", "alert");
}

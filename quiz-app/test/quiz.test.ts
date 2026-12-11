// @vitest-environment jsdom
// @vitest-environment-options {"url":"http://localhost"}

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Question } from "../src/quiz";
import {
  loadQuestions,
  renderLoadError,
  startQuiz
} from "../src/quiz";

const rootId = "quiz";

function getRoot(): HTMLDivElement {
  const root = document.getElementById(rootId);
  if (!(root instanceof HTMLDivElement)) throw new Error("Missing test quiz root.");
  return root;
}

function questionFromTitle(questions: Question[]): Question {
  const title = getRoot().querySelector("h2")?.textContent;
  const question = questions.find((item) => item.text === title);
  if (!question) throw new Error(`Unexpected question: ${title}`);
  return question;
}

function chooseOption(index: number): void {
  const button = getRoot().querySelectorAll<HTMLButtonElement>(".option")[index];
  if (!button) throw new Error(`Missing option at index ${index}.`);
  button.click();
}

function clickPrimary(label: string): void {
  const button = [...getRoot().querySelectorAll<HTMLButtonElement>(".primary")]
    .find((item) => item.textContent === label);
  if (!button) throw new Error(`Missing button: ${label}`);
  button.click();
}

function responseWithJson(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status });
}

beforeEach(() => {
  document.body.innerHTML = `<div id="${rootId}"></div>`;
  const values = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, String(value))
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: storage
  });
  globalThis.localStorage.clear();
});

describe("quiz flow", () => {
  it("loads questions, accepts answers once, scores them, and shows results", () => {
    const questions: Question[] = [
      { text: "First question", options: ["A", "B"], answer: 1 },
      { text: "Second question", options: ["C", "D"], answer: 0 }
    ];
    startQuiz(getRoot(), questions);

    for (let index = 0; index < questions.length; index++) {
      const currentQuestion = questionFromTitle(questions);
      chooseOption(currentQuestion.answer);
      expect(getRoot().querySelector(".meta")?.textContent).toContain(
        `Score: ${index + 1}`
      );
      expect([...getRoot().querySelectorAll<HTMLButtonElement>(".option")]
        .every((button) => button.disabled)).toBe(true);

      const correctButton = getRoot().querySelectorAll<HTMLButtonElement>(".option")[
        currentQuestion.answer
      ];
      if (!correctButton) throw new Error("Missing correct option button.");
      correctButton.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      expect(getRoot().querySelector(".meta")?.textContent).toContain(
        `Score: ${index + 1}`
      );

      clickPrimary(index === questions.length - 1 ? "Finish" : "Next →");
    }

    expect(getRoot().querySelector(".result .score")?.textContent).toBe("2 / 2");
    expect(getRoot().querySelector(".result")?.textContent).toContain("Perfect!");
    expect(localStorage.getItem("quiz-best")).toBe("2");

    clickPrimary("Play again");
    expect(getRoot().querySelector(".meta")?.textContent).toContain("Score: 0");
  });

  it("shows a clear result for an empty question set", () => {
    startQuiz(getRoot(), []);

    expect(getRoot().querySelector(".result .score")?.textContent).toBe("0 / 0");
    expect(getRoot().querySelector(".result")?.textContent).toContain(
      "No questions are available."
    );
    expect(getRoot().textContent).not.toContain("NaN");
  });

  it("handles one question with duplicate options and very long text", () => {
    const longText = `Question ${"x".repeat(5000)}`;
    const longOption = `<b>${"answer ".repeat(1000)}</b>`;
    const questions: Question[] = [
      { text: longText, options: ["Same answer", longOption, "Same answer"], answer: 2 }
    ];
    startQuiz(getRoot(), questions);

    expect(getRoot().querySelector("h2")?.textContent).toBe(longText);
    expect(getRoot().querySelectorAll(".option")[1]?.textContent).toBe(longOption);
    expect(getRoot().querySelector("b")).toBeNull();

    chooseOption(2);
    clickPrimary("Finish");
    expect(getRoot().querySelector(".result .score")?.textContent).toBe("1 / 1");
  });
});

describe("question loading errors", () => {
  it("loads and validates a question file", async () => {
    const questions: Question[] = [
      { text: "Loaded question", options: ["Wrong", "Right"], answer: 1 }
    ];
    const fetcher: typeof fetch = vi.fn(async () => responseWithJson(questions));

    await expect(loadQuestions("/questions.json", fetcher)).resolves.toEqual(questions);
  });

  it("reports a missing quiz file clearly", async () => {
    const fetcher: typeof fetch = vi.fn(async () => new Response("", { status: 404 }));

    await expect(loadQuestions("/missing-questions.json", fetcher)).rejects.toThrow(
      "Could not load quiz questions (HTTP 404)."
    );
  });

  it("reports malformed JSON clearly", async () => {
    const fetcher: typeof fetch = vi.fn(async () => new Response("{", { status: 200 }));

    await expect(loadQuestions("/questions.json", fetcher)).rejects.toThrow(
      "Quiz questions file contains malformed JSON."
    );
  });

  it("rejects invalid question input and displays the error", async () => {
    const fetcher: typeof fetch = vi.fn(async () =>
      responseWithJson([{ text: "Invalid answer", options: ["Only one"], answer: 1 }])
    );

    let error: unknown;
    try {
      await loadQuestions("/questions.json", fetcher);
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(Error);
    if (!(error instanceof Error)) throw new Error("Expected an invalid question error.");
    expect(error.message).toBe("Question 1 has an invalid answer index.");
    renderLoadError(getRoot(), error);
    expect(getRoot().querySelector('[role="alert"]')?.textContent).toBe(
      "Question 1 has an invalid answer index."
    );
  });
});

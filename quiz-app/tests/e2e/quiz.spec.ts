import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

interface Question {
  text: string;
  options: string[];
  answer: number;
}

async function serveQuestions(page: Page, questions: Question[]): Promise<void> {
  await page.route("**/questions.json", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(questions)
    })
  );
}

test("completes a quiz, scores answers, and allows replay", async ({ page }) => {
  const questions: Question[] = [
    { text: "What is 2 + 2?", options: ["3", "4"], answer: 1 },
    { text: "What is the capital of Japan?", options: ["Tokyo", "Osaka"], answer: 0 }
  ];
  await serveQuestions(page, questions);
  await page.goto("/");

  for (let index = 0; index < questions.length; index++) {
    const title = await page.locator("#quiz h2").textContent();
    const question = questions.find((item) => item.text === title);
    if (!question) throw new Error(`Unexpected quiz question: ${title}`);

    await page.getByRole("button", { name: question.options[question.answer], exact: true }).click();
    await expect(page.locator(".meta")).toContainText(`Score: ${index + 1}`);
    await expect(page.getByRole("button", { name: /correct/ })).toBeDisabled();
    await page.getByRole("button", {
      name: index === questions.length - 1 ? "Finish" : "Next →"
    }).click();
  }

  await expect(page.getByRole("heading", { name: "Quiz complete" })).toBeVisible();
  await expect(page.locator(".result .score")).toHaveText("2 / 2");
  await expect(page.locator(".result")).toContainText("Best score: 2 / 2");

  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.locator(".meta")).toContainText("Score: 0");
});

test("shows a clear result for an empty question set", async ({ page }) => {
  await serveQuestions(page, []);
  await page.goto("/");

  await expect(page.locator(".result .score")).toHaveText("0 / 0");
  await expect(page.locator(".result")).toContainText("No questions are available.");
  await expect(page.locator("#quiz")).not.toContainText("NaN");
});

test("supports a single question with duplicate choices and long text", async ({ page }) => {
  const longText = `Question ${"x".repeat(3000)}`;
  const longOption = `<b>${"answer ".repeat(600)}</b>`;
  await serveQuestions(page, [
    { text: longText, options: ["Repeated choice", longOption, "Repeated choice"], answer: 2 }
  ]);
  await page.goto("/");

  await expect(page.getByRole("heading", { name: longText })).toBeVisible();
  await expect(page.locator(".option").nth(0)).toHaveText("Repeated choice");
  await expect(page.locator(".option").nth(1)).toHaveText(longOption);
  await expect(page.locator("#quiz b")).toHaveCount(0);

  await page.locator(".option").nth(2).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.locator(".result .score")).toHaveText("1 / 1");
});

test("reports a missing question file", async ({ page }) => {
  await page.route("**/questions.json", (route) =>
    route.fulfill({ status: 404, body: "Not Found" })
  );
  await page.goto("/");

  await expect(page.getByRole("alert")).toHaveText(
    "Could not load quiz questions (HTTP 404)."
  );
});

test("reports malformed question JSON", async ({ page }) => {
  await page.route("**/questions.json", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "{" })
  );
  await page.goto("/");

  await expect(page.getByRole("alert")).toHaveText(
    "Quiz questions file contains malformed JSON."
  );
});

test("reports invalid answer indexes", async ({ page }) => {
  await serveQuestions(page, [
    { text: "Invalid question", options: ["Only one"], answer: 1 }
  ]);
  await page.goto("/");

  await expect(page.getByRole("alert")).toHaveText(
    "Question 1 has an invalid answer index."
  );
});

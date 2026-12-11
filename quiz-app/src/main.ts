import { loadQuestions, renderLoadError, startQuiz } from "./quiz";

const root = document.getElementById("quiz");
if (!(root instanceof HTMLDivElement)) {
  throw new Error('Quiz root element "#quiz" was not found.');
}

loadQuestions("/questions.json")
  .then((questions) => startQuiz(root, questions))
  .catch((error: unknown) => renderLoadError(root, error));

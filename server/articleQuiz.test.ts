import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseArticleQuiz } from "../shared/articleQuiz";

describe("article quiz formatting", () => {
  it("renders all 20 supplied chapter questions with four options and one correct answer", () => {
    const source = readFileSync(new URL("./fixtures/tanya-23.md", import.meta.url), "utf8");
    const quiz = parseArticleQuiz(source);
    expect(quiz?.questions).toHaveLength(20);
    expect(quiz?.questions.every(q => q.answers.length === 4 && q.answers.filter(a => a.correct).length === 1)).toBe(true);
    expect(quiz?.preQuiz).toContain("נקודות וכלים טיפוליים");
    expect(quiz?.postQuiz).toBe("");
  });
  it("preserves the original chapter format", () => {
    const quiz = parseArticleQuiz('Intro\nשאלות רב בררתיות\n**1. Question?**\nא. No\n⭕ **ב. Yes**\nג. No\nד. No\n\nסיום');
    expect(quiz?.questions[0].answers).toHaveLength(4);
    expect(quiz?.questions[0].answers[1].correct).toBe(true);
    expect(quiz?.postQuiz).toBe('סיום');
  });
  it("accepts chapter 23 headings, Hebrew geresh and bold correct answers", () => {
    const quiz = parseArticleQuiz('Intro\n## **מבחן רב־ברירתי – פרק כ״ג**\n20 שאלות\n### **1. שאלה?**\nא׳. לא\nב׳. לא\n**ג׳. נכון**\nד׳. לא');
    expect(quiz?.questions[0].text).toBe('שאלה?');
    expect(quiz?.questions[0].answers).toHaveLength(4);
    expect(quiz?.questions[0].answers[2]).toEqual({ letter: 'ג', text: 'נכון', correct: true });
  });
  it("falls back to the complete original content for malformed/no quizzes", () => {
    expect(parseArticleQuiz('Text ⭕ without a quiz heading')).toBeNull();
    expect(parseArticleQuiz('## מבחן רב־ברירתי\n### **1. Missing answers**')).toBeNull();
    expect(parseArticleQuiz('Ordinary article')).toBeNull();
  });
});

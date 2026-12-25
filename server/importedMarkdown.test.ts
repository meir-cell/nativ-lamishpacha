import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { normalizeImportedMarkdown } from '../shared/importedMarkdown';
import { parseArticleQuiz } from '../shared/articleQuiz';
describe('Word-imported emphasis', () => {
  it('moves edge whitespace outside strong markers', () => {
    expect(normalizeImportedMarkdown('**מקור **(ביאור)** המשך **')).toBe('**מקור** (ביאור) **המשך** ');
  });
  it('keeps headings and ordinary paragraphs', () => {
    expect(normalizeImportedMarkdown('## **ביאור הפרק **\nטקסט רגיל')).toBe('## **ביאור הפרק** \nטקסט רגיל');
  });
  it('preserves every word and all quiz answers in the actual chapter', () => {
    const source = readFileSync(new URL('./fixtures/tanya-23.md', import.meta.url), 'utf8');
    const normalized = normalizeImportedMarkdown(source);
    const plain = (s: string) => s.replace(/\*/g, '').replace(/\s/g, '');
    expect(plain(normalized)).toBe(plain(source));
    const quiz = parseArticleQuiz(normalized)!;
    expect(quiz.questions).toHaveLength(20);
    expect(quiz.questions.every(q => q.answers.length === 4 && q.answers.filter(o => o.correct).length === 1)).toBe(true);
  });
});

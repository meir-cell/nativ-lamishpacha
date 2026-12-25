export type ArticleQuizQuestion = {
  num: number; text: string; answers: { letter: string; text: string; correct: boolean }[];
};

/** Both the existing chapter format and Word-to-Markdown chapter imports. */
export function parseArticleQuiz(content: string) {
  const lines = content.split("\n");
  const marker = lines.findIndex(line => /שאלות רב[־ -]*בר(?:ר|יר)תיות|מבחן רב[־ -]*ברירתי/.test(line));
  if (marker < 0) return null;
  const questions: ArticleQuizQuestion[] = [];
  let current: ArticleQuizQuestion | null = null;
  let postIndex = lines.length;
  const intro: string[] = [];
  for (let i = marker + 1; i < lines.length; i++) {
    const line = lines[i].trim().replace(/^#{1,6}\s*/, "");
    if (!line) continue;
    const plain = line.replace(/^⭕\s*/, "").replace(/^\*\*|\*\*$/g, "").trim();
    const question = plain.match(/^(\d+)\.\s*(.+)$/);
    if (question) {
      if (current) questions.push(current);
      current = { num: Number(question[1]), text: question[2], answers: [] };
      continue;
    }
    const answer = plain.match(/^([א-ד])[׳'״"]?\.\s*(.+)$/);
    if (answer && current) {
      current.answers.push({ letter: answer[1], text: answer[2].replace(/\*\*/g, ""),
        correct: /^⭕/.test(line) || /^\*\*[א-ד]/.test(line) });
      continue;
    }
    if (current) { postIndex = i; break; }
    intro.push(lines[i]);
  }
  if (current) questions.push(current);
  // Never discard source text if an unexpected import format cannot be parsed.
  if (!questions.length || questions.some(q => !q.answers.length)) return null;
  return { preQuiz: [...lines.slice(0, marker), ...intro].join("\n"), questions,
    postQuiz: lines.slice(postIndex).join("\n").trim() };
}

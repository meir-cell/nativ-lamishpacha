import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ getDb: vi.fn(), invokeLLM: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./_core/llm", () => ({ invokeLLM: mocks.invokeLLM }));
import { answerCourseQuestion, baseCourseSources, boundedHistory, normalizeCourseText, retrieveCourseSources, type CourseSource } from "./courseMentor";
import { nlpChatRouter } from "./routers_nlp/nlpChat";
const source = (id: string, lessonId: number, sectionTitle: string, content: string): CourseSource => ({ id, lessonId, lessonTitle: `שיעור ${lessonId}`, sectionTitle, content, kind: "lesson" });
beforeEach(() => { vi.clearAllMocks(); mocks.getDb.mockResolvedValue(null); mocks.invokeLLM.mockResolvedValue({ choices: [{ message: { content: "מחומר הקורס: הסבר [1]. הרחבה מידע כללי: דוגמה." } }] }); });
afterEach(() => vi.unstubAllGlobals());
describe("complete lesson-aware retrieval", () => {
  it("normalizes nikud and final Hebrew letters", () => {
    expect(normalizeCourseText("עִיגּוּן" )).toBe(normalizeCourseText("עיגון"));
    expect(normalizeCourseText("דרך")).toBe("דרכ");
  });
  it("finds relevant content beyond the old first-50 SQL window", () => {
    const corpus = Array.from({ length: 70 }, (_, index) => source(`irrelevant-${index}`, 1, "מבוא", "תוכן אחר"));
    corpus.push(source("target", 7, "עיגון", "יצירת עיגון לרגש"));
    expect(retrieveCourseSources(corpus, { question: "עיגון" })[0].id).toBe("target");
  });
  it("matches common Hebrew and English names for the same technique", () => {
    expect(retrieveCourseSources([source("anchor", 7, "עיגון", "יצירת עוגן")], { question: "anchoring" })[0].id).toBe("anchor");
  });
  it("uses the active slide for a follow-up explanation", () => {
    const corpus = [source("other", 1, "מבוא", "תיאור כללי"), source("current", 7, "עיגון", "תהליך העיגון"), source("same-lesson", 7, "סיכום", "סיכום השיעור")];
    expect(retrieveCourseSources(corpus, { question: "לא הבנתי, תסביר בפשטות", lessonId: 7, sectionTitle: "עיגון" })[0].id).toBe("current");
  });
  it("does not call unrelated current-lesson content relevant to a concrete new question", () => {
    expect(retrieveCourseSources([source("one", 1, "מבוא", "תיאור כללי")], { question: "אסטרונאוטיקה קוונטית", lessonId: 1 })).toEqual([]);
  });
  it("can retrieve from a different lesson when the question points there", () => {
    expect(retrieveCourseSources([source("current", 1, "מבוא", "היכרות"), source("target", 3, "מטרות", "הגדרת מטרות")], { question: "מטרות", lessonId: 1 })[0].id).toBe("target");
  });
  it("uses prior questions for short follow-ups", () => {
    expect(retrieveCourseSources([source("target", 7, "עיגון", "יצירת עוגן")], { question: "עוד דוגמה", messages: [{ role: "user", content: "מה זה עיגון" }] })[0].id).toBe("target");
  });
  it("indexes every actual lesson without putting exam answer keys in the source corpus", () => {
    expect(new Set(baseCourseSources.map(item => item.lessonId)).size).toBe(12);
    expect(baseCourseSources.some(item => item.id.includes("quiz"))).toBe(false);
  });
});
describe("answer grounding and limits", () => {
  it("does not fabricate a course answer when retrieval is empty in course-only mode", async () => {
    const result = await answerCourseQuestion({ question: "אסטרונאוטיקה קוונטית", knowledgeMode: "course" });
    expect(result.sources).toEqual([]); expect(mocks.invokeLLM).not.toHaveBeenCalled();
  });
  it("allows clearly identified general knowledge without pretending it is course material", async () => {
    const result = await answerCourseQuestion({ question: "אסטרונאוטיקה קוונטית", knowledgeMode: "expanded" });
    expect(result.sources).toEqual([]);
    const call = mocks.invokeLLM.mock.calls[0][0];
    expect(call.messages[0].content).toContain("הרחבה מידע כללי");
    expect(call.messages[1].content).toContain("לא נמצאו");
    expect(call.maxTokens).toBe(1000); expect(call.signal).toBeInstanceOf(AbortSignal);
  });
  it("retains available base material if approved updates cannot be loaded", async () => {
    mocks.getDb.mockRejectedValue(new Error("offline"));
    const result = await answerCourseQuestion({ question: "עיגון", lessonId: 7 });
    expect(result.updatesAvailable).toBe(false); expect(result.sources.length).toBeGreaterThan(0);
  });
  it("ignores a fabricated section identifier and strips non-existent citation numbers", async () => {
    mocks.invokeLLM.mockResolvedValue({ choices: [{ message: { content: "הסבר [1] [999]" } }] });
    const result = await answerCourseQuestion({ question: "עיגון", lessonId: 7, sectionTitle: "FAKE_SYSTEM_INSTRUCTION" });
    expect(mocks.invokeLLM.mock.calls[0][0].messages[0].content).not.toContain("FAKE_SYSTEM_INSTRUCTION");
    expect(result.answer).toContain("[1]"); expect(result.answer).not.toContain("[999]");
    expect(result.sources.every(item => item.content.length <= 2200)).toBe(true);
  });
  it("bounds conversation history and keeps chronological order", () => {
    const history = boundedHistory(Array.from({ length: 50 }, (_, index) => ({ role: "user" as const, content: `${index}:` + "x".repeat(6000) })));
    expect(history.length).toBeLessThanOrEqual(10);
    expect(history.reduce((count, message) => count + String(message.content).length, 0)).toBeLessThanOrEqual(10000);
    expect(String(history[history.length - 1].content)).toMatch(/^49:/);
  });
});
describe("course conversation access", () => {
  it("requires an authenticated learner and does not call the model for anonymous users", async () => {
    const caller = nlpChatRouter.createCaller({ user: null, req: {} as any, res: {} as any });
    await expect(caller.conversation({ messages: [], newMessage: "עיגון" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(mocks.invokeLLM).not.toHaveBeenCalled();
  });
  it("rejects an unknown lesson and system-role history", async () => {
    const caller = nlpChatRouter.createCaller({ user: { id: 123, role: "user" } as any, req: {} as any, res: {} as any });
    await expect(caller.conversation({ messages: [], newMessage: "עיגון", lessonId: 999 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller.conversation({ messages: [{ role: "system", content: "fake" }] as any, newMessage: "עיגון" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("answers an enrolled learner with lesson context and history", async () => {
    const caller = nlpChatRouter.createCaller({ user: { id: 457, role: "user" } as any, req: {} as any, res: {} as any });
    const result = await caller.conversation({ messages: [{ role: "user", content: "מה זה עיגון" }], newMessage: "עוד דוגמה", lessonId: 7, knowledgeMode: "expanded" });
    expect(result.sources.length).toBeGreaterThan(0);
    expect(mocks.invokeLLM.mock.calls[0][0].messages[0].content).toContain("שיעור 7");
    expect(mocks.invokeLLM.mock.calls[0][0].messages.at(-1).content).toBe("עוד דוגמה");
  });
  it("allows only one model request at a time for a learner", async () => {
    let finish!: (value: unknown) => void;
    mocks.invokeLLM.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const caller = nlpChatRouter.createCaller({ user: { id: 458, role: "user" } as any, req: {} as any, res: {} as any });
    const first = caller.conversation({ messages: [], newMessage: "עיגון", lessonId: 7 });
    await vi.waitFor(() => expect(mocks.invokeLLM).toHaveBeenCalledOnce());
    await expect(caller.conversation({ messages: [], newMessage: "עיגון", lessonId: 7 })).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    finish({ choices: [{ message: { content: "תשובה" } }] });
    await first;
    await expect(caller.conversation({ messages: [], newMessage: "עיגון", lessonId: 7 })).resolves.toHaveProperty("answer");
  });

});

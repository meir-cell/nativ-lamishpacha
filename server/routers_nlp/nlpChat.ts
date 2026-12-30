import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { answerCourseQuestion } from "../courseMentor";
import { lessons } from "../../client/src/lib/courseData";

const question = z.string().trim().min(1).max(2000);
const context = {
  lessonId: z.number().int().refine(id => lessons.some(lesson => lesson.id === id), "שיעור לא קיים").optional(),
  sectionTitle: z.string().trim().max(500).optional(),
  knowledgeMode: z.enum(["course", "expanded"]).default("expanded"),
};
const requests = new Map<number, { start: number; count: number; active: boolean }>();
async function ask(userId: number, input: Parameters<typeof answerCourseQuestion>[0]) {
  const now = Date.now();
  for (const [key, value] of Array.from(requests)) if (!value.active && now - value.start > 60000) requests.delete(key);
  const state = requests.get(userId) || { start: now, count: 0, active: false };
  if (state.active || state.count >= 12) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "יש להמתין לתשובה או לנסות שוב בעוד דקה" });
  state.count++; state.active = true; requests.set(userId, state);
  try { return await answerCourseQuestion(input); }
  catch {
    throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "המנטור אינו זמין כרגע. אפשר לנסות שוב; חומרי השיעור נשארים זמינים." });
  } finally { state.active = false; }
}

export const nlpChatRouter = router({
  // Compatibility for the course's public welcome chat. No private lesson context.
  chat: publicProcedure.input(z.object({ question })).mutation(async ({ input }) => {
    try { return await answerCourseQuestion({ question: input.question, knowledgeMode: "expanded" }); }
    catch { throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "לא ניתן לענות כרגע. נסו שוב בעוד רגע." }); }
  }),
  conversation: protectedProcedure.input(z.object({
    messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(6000) })).max(50),
    newMessage: question,
    ...context,
  })).mutation(({ input, ctx }) => ask(ctx.user.id, { ...input, question: input.newMessage })),
});

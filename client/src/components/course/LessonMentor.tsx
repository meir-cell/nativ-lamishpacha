import { useEffect, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import MentorSources, { type MentorSource } from "./MentorSources";

type ChatMessage = { role: "user" | "assistant"; content: string; sources?: MentorSource[]; topic?: string };
type Props = { lessonId: number; lessonTitle: string; sectionTitle?: string; onOpen?: () => void };
export default function LessonMentor({ lessonId, lessonTitle, sectionTitle, onOpen }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [knowledgeMode, setKnowledgeMode] = useState<"course" | "expanded">("expanded");
  const [error, setError] = useState("");
  const [updatesUnavailable, setUpdatesUnavailable] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const busy = useRef(false);
  const lastRequest = useRef<Parameters<ReturnType<typeof trpc.nlp.conversation.useMutation>["mutateAsync"]>[0] | null>(null);
  const conversation = trpc.nlp.conversation.useMutation();
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [messages, error]);

  async function send(text: string, retry = false) {
    if (!text.trim() || busy.current) return;
    const request = retry ? lastRequest.current : {
      newMessage: text.trim(), messages: messages.slice(-10).map(message => ({ role: message.role, content: message.content.slice(0, 6000) })),
      lessonId, sectionTitle, knowledgeMode,
    };
    if (!request) return;
    lastRequest.current = request;
    busy.current = true; setError(""); onOpen?.();
    if (!retry) {
      setMessages(previous => [...previous, { role: "user", content: text.trim(), topic: sectionTitle || lessonTitle }]);
      setQuestion("");
    }
    try {
      const result = await conversation.mutateAsync(request);
      if (!alive.current) return;
      setMessages(previous => [...previous, { role: "assistant", content: result.answer, sources: result.sources }]);
      setUpdatesUnavailable(!result.updatesAvailable);
    } catch (failure) {
      if (alive.current) setError(failure instanceof Error ? failure.message : "לא ניתן לקבל תשובה כרגע. אפשר לנסות שוב.");
    } finally { busy.current = false; }
  }
  const suggestions = ["הסבר את הנושא בפשטות", "תן דוגמה מעשית לנושא", "תרגל איתי את הנושא צעד אחד בכל פעם"];
  return <details open={open} onToggle={event => {
    const next = event.currentTarget.open; setOpen(next); if (next) onOpen?.();
  }} className="my-4 rounded-xl border border-[#C9A84C]/40 bg-[#141821] text-slate-100 text-right" dir="rtl">
    <summary className="cursor-pointer px-4 py-3 font-bold text-[#F0C040]">שאל את נועם על השיעור</summary>
    <div className="px-3 pb-4 sm:px-4 space-y-3">
      <p className="text-sm">שיעור {lessonId}: {lessonTitle}{sectionTitle && ` · ${sectionTitle}`}</p>
      <label className="flex flex-wrap items-center gap-2 text-sm">
        בסיס התשובה
        <select value={knowledgeMode} onChange={event => setKnowledgeMode(event.target.value as typeof knowledgeMode)} disabled={conversation.isPending} className="rounded-lg bg-white px-3 py-2 text-slate-900 max-w-full">
          <option value="expanded">חומרי הקורס והרחבה מידע כללי</option>
          <option value="course">חומרי הקורס בלבד</option>
        </select>
      </label>
      <p className="text-xs text-slate-300">עוזר AI. ההרחבות הכלליות הן מידע של המודל, ללא חיפוש אינטרנט בזמן אמת. אין צורך לשתף פרטים אישיים.</p>
      {!messages.length && <div className="flex flex-wrap gap-2">{suggestions.map(suggestion => <button key={suggestion} type="button" disabled={conversation.isPending} onClick={() => void send(suggestion)} className="rounded-lg border border-white/30 px-3 py-2 text-sm hover:bg-white/10">{suggestion}</button>)}</div>}
      <div ref={logRef} role="log" aria-label="שיחה עם נועם" aria-live="polite" aria-relevant="additions" className="max-h-[45dvh] overflow-y-auto overscroll-contain space-y-3 [overflow-wrap:anywhere]">
        {messages.map((message, index) => <div key={index} className={`rounded-lg p-3 text-sm leading-relaxed ${message.role === "user" ? "bg-white/10" : "bg-black/20"}`}>
          <p className="font-bold mb-1">{message.role === "user" ? "השאלה שלך" : "נועם"}</p>
          {message.topic && <p className="text-xs text-slate-300 mb-1">על {message.topic}</p>}
          <p className="whitespace-pre-wrap">{message.content}</p>
          {message.sources && <MentorSources sources={message.sources} />}
        </div>)}
      </div>
      {updatesUnavailable && <p role="status" className="text-xs text-amber-200">התוספות המאושרות אינן זמינות כרגע; נעשה שימוש בחומרי הבסיס הזמינים.</p>}
      {conversation.isPending && <p role="status" className="text-sm">נועם בודק את חומרי הקורס ומכין תשובה…</p>}
      {error && <div role="alert" className="text-sm text-amber-200"><p>{error}</p><button type="button" onClick={() => void send(lastRequest.current?.newMessage || "", true)} className="underline py-2">נסה שוב</button></div>}
      <form onSubmit={event => { event.preventDefault(); void send(question); }} className="space-y-2">
        <label className="block text-sm" htmlFor={`mentor-question-${lessonId}`}>השאלה על השיעור או הנושא</label>
        <textarea ref={inputRef} id={`mentor-question-${lessonId}`} value={question} onChange={event => setQuestion(event.target.value)} maxLength={2000} rows={3} disabled={conversation.isPending}
          onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(question); } }}
          className="w-full rounded-lg bg-white text-slate-900 p-3 text-base" placeholder="למשל: איך מיישמים את הרעיון הזה בשיחה?" />
        <div className="flex items-center justify-between gap-3">
          <button type="submit" disabled={!question.trim() || conversation.isPending} className="rounded-lg bg-[#F0C040] text-slate-950 font-bold px-5 py-2 disabled:opacity-50">שליחת שאלה</button>
          <button type="button" disabled={conversation.isPending || !messages.length} onClick={() => { setMessages([]); setError(""); lastRequest.current = null; }} className="text-sm underline py-2 disabled:opacity-50">שיחה חדשה</button>
        </div>
      </form>
    </div>
  </details>;
}

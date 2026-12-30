export type MentorSource = {
  id: string; number: number; lessonId: number; lessonTitle: string;
  sectionTitle: string; content: string; kind: "lesson" | "approved-update";
};
export default function MentorSources({ sources }: { sources: MentorSource[] }) {
  if (!sources.length) return null;
  return <details className="mt-3 text-sm border-t border-current/20 pt-2">
    <summary className="cursor-pointer">קטעי הקורס שנשלפו ({sources.length})</summary>
    <div className="mt-2 space-y-3">
      {sources.map(source => <div key={source.id}>
        <p className="font-bold">[{source.number}] שיעור {source.lessonId}: {source.lessonTitle} — {source.sectionTitle}</p>
        {source.kind === "approved-update" && <p>תוספת מאושרת לקורס</p>}
        <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed">{source.content}</p>
        <a href={`/nlp?lesson=${source.lessonId}`} className="underline">פתיחת השיעור</a>
      </div>)}
    </div>
  </details>;
}

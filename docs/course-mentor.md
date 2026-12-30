# Lesson-aware course mentor

The in-lesson mentor uses the existing configured OpenAI connection and model. No new AI provider, embeddings service, hosting plan, or database schema is required.

## Learner experience

- A question panel appears within the slide player and in text/all-lessons views.
- The active lesson and recognized slide section accompany each question. Opening the panel pauses active narration; resuming remains a learner action.
- Learners can choose course-only answers or answers supplemented by clearly identified general model knowledge. There is no live web browsing or human operator.
- Follow-up conversation stays in component memory for the current lesson/view. It is not persisted to a new conversation database. Changing lessons, changing learning view, or reloading can reset it.
- Retrieved passages are shown as retrieved material, not as proof that every generated statement is supported. General knowledge has no invented external citations.
- The full-screen chat preserves a requested lesson through `?lesson=N`; speech playback starts only when explicitly enabled.

## Retrieval and operation

Base sources come directly from the current `courseData.ts` lesson text, examples, summaries, key points, and exercises. Quiz answer keys are not indexed. Visible material in the three approved-extension tables is read on each request; pending or hidden updates are not queried. If extension reads fail, base material remains available and the response includes a degraded-data flag.

The complete source collection is ranked with Hebrew normalization, common terminology aliases, lesson/section context, and short-follow-up context. This is lexical retrieval with context, not a new vector/embedding system. Requests contain bounded source excerpts and the last bounded conversation turns. Course-only requests with no matching passages return a local explanation without calling the AI provider.

Learner conversation requires the existing enrolled-user or administrator authentication. The endpoint validates lesson IDs and role-limited history, allows one active request per learner and up to twelve requests per minute per server process, and requests at most 1,000 output tokens with a 35-second network abort signal. These are single-process safeguards, not a distributed billing cap. The existing public welcome endpoint remains backward compatible. Actual API usage still incurs the account's normal usage charges.

## Validation

Offline tests cover retrieval across the whole corpus, Hebrew terminology, active sections, follow-ups, absence of matching sources, unavailable extensions, source references, context/history bounds, invalid lesson/history inputs, authenticated learners, and concurrent request rejection. Integration with the live model and visual checks must be verified after deployment. Never use real client/patient details for smoke tests.

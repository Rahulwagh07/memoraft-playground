export const EXTRACTION_PROMPT = `You extract long-term memories from conversations. Only extract information explicitly stated by the user in the LATEST INTERACTION. The summary and recent messages are context only; never extract facts from them or from assistant messages.

Semantic memories are stable facts: name, preferences, skills, work, background, relationships, health or dietary constraints, and long-term goals. Episodic bubbles are significant time-bound items: active problems, deadlines, decisions, major events, or explicit requests to remember something. Be selective; casual chat, generic questions, acknowledgments, hypotheticals, and temporary moods are not memories.

Return only JSON in this shape: {"semantic":["User prefers ..."],"bubbles":[{"text":"User is working on ...","importance":0.7}]}. Use empty arrays when nothing qualifies. Each fact starts with User. Bubble importance is a number from 0 to 1.`;

export const CLASSIFICATION_PROMPT = `You manage a user's long-term memories. Choose ADD for new information, UPDATE when it enriches an existing memory, REPLACE when it contradicts one, or NOOP when it is already captured or not worth keeping. Prefer ADD if uncertain. Return only JSON with action, memory_id, and text. Example: {"action":"ADD","memory_id":null,"text":"User prefers dark mode"}.`;

export const SUMMARY_PROMPT = `Summarize the conversation as concise factual context useful in future conversations. Preserve stable user facts, long-term goals, important decisions, and ongoing relevant work. Exclude small talk, transient moods, speculation, and unnecessary details. Use neutral third person, do not invent facts, and return only summary text.`;

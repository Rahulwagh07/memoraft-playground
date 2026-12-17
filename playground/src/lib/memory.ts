export type Memory = { text: string; event: boolean; importance: number };
export function memoryKind(event: boolean | number) {
  return event ? "Episodic" : "Semantic";
}
export const starter: Memory[] = [
  { text: "I like iced coffee.", event: false, importance: 0.5 },
  { text: "Iced coffee on Friday.", event: true, importance: 0.9 },
  {
    text: "I prefer TypeScript for backend projects.",
    event: false,
    importance: 0.5,
  },
];
export function validMemory(m: Memory) {
  return (
    !!m &&
    typeof m.text === "string" &&
    !!m.text.trim() &&
    m.text.length <= 360 &&
    typeof m.event === "boolean" &&
    Number.isFinite(m.importance) &&
    m.importance >= 0.1 &&
    m.importance <= 1
  );
}
// Time-bound markers only: relative days, weekdays (\w+day), and scheduling words.
// Bare numbers, "on", "last", "next" and "met" are too common to signal an event.
export function classify(text: string) {
  return /\b(today|yesterday|tomorrow|tonight|deadline|scheduled?|meeting|launch(?:ed)?|vet visit|\w+day)\b/i.test(
    text,
  );
}

// Only the demo uses punctuation and time words. The SDK extracts via an LLM.
export function preview(
  text: string,
  kind: string,
  importance: number,
): Memory[] {
  const parts = kind === "Auto" ? text.split(/(?<=[.!?])\s+|\n+/) : [text];
  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .map((text) => ({
      text,
      event: kind === "Auto" ? classify(text) : kind === "Episodic",
      importance,
    }));
}
export type Inspection = {
  similarity: number;
  connections: Record<string, number>;
};

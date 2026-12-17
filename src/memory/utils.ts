import type { Bubble } from "../types.js";

export interface ExtractionResult {
  semantic: string[];
  bubbles: Bubble[];
}

interface Decision {
  action: "ADD" | "UPDATE" | "REPLACE" | "DELETE" | "NOOP";
  memory_id: number | null;
  text: string | null;
}

export function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length === 0 || left.length !== right.length) return 0;
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < left.length; index++) {
    const a = left[index] ?? 0;
    const b = right[index] ?? 0;
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  const denominator = Math.sqrt(leftNorm * rightNorm);
  return denominator === 0 ? 0 : dot / denominator;
}

export function parseEmbedding(value: string | number[]): number[] {
  return Array.isArray(value) ? value : (JSON.parse(value) as number[]);
}

export function parseJsonObject(raw: string): Record<string, unknown> {
  const json = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)?.[1] ?? raw;
  const parsed: unknown = JSON.parse(json.trim());
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new TypeError("Expected a JSON object");
  }
  return parsed as Record<string, unknown>;
}

export function parseDecision(raw: string, fact: string): Decision {
  try {
    const value = parseJsonObject(raw);
    const action =
      typeof value.action === "string" ? value.action.toUpperCase() : "ADD";
    const valid = ["ADD", "UPDATE", "REPLACE", "DELETE", "NOOP"].includes(
      action,
    );
    const memoryId =
      typeof value.memory_id === "number" &&
      Number.isInteger(value.memory_id) &&
      value.memory_id > 0
        ? value.memory_id
        : null;
    const text = typeof value.text === "string" ? value.text : fact;
    return {
      action: valid ? (action as Decision["action"]) : "ADD",
      memory_id: memoryId,
      text,
    };
  } catch {
    return { action: "ADD", memory_id: null, text: fact };
  }
}

export function isBubble(value: unknown): value is Bubble {
  if (typeof value !== "object" || value === null || !("text" in value))
    return false;
  return typeof value.text === "string";
}

export function getConnections(metadata: string | null): number[] {
  if (!metadata) return [];
  try {
    const parsed = JSON.parse(metadata) as {
      connections?: { bubble_ids?: unknown };
    };
    return Array.isArray(parsed.connections?.bubble_ids)
      ? parsed.connections.bubble_ids.filter(
          (id): id is number => typeof id === "number",
        )
      : [];
  } catch {
    return [];
  }
}

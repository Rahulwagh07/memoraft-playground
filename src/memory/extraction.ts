import type { SqliteDatabase } from "../storage/sqlite.js";
import { insertMemory } from "./store.js";
import { CLASSIFICATION_PROMPT, EXTRACTION_PROMPT } from "../prompts.js";
import { LlmClient } from "../llm.js";
import {
  cosineSimilarity,
  isBubble,
  parseDecision,
  parseEmbedding,
  parseJsonObject,
} from "./utils.js";
import type { ExtractionResult } from "./utils.js";

export async function extractMemories(
  llm: LlmClient,
  latest: string,
  summary: string,
  recent: string,
  debug: boolean,
): Promise<ExtractionResult> {
  const raw = await llm.complete(
    EXTRACTION_PROMPT,
    `Conversation Summary:\n${summary}\n\nRecent Messages:\n${recent}\n\nLatest Interaction:\n${latest}\n\nExtract memories.`,
    0.1,
  );
  if (debug)
    console.info(`[memoraft] Extraction response: ${raw.slice(0, 500)}`);
  try {
    const parsed = parseJsonObject(raw) as Partial<ExtractionResult>;
    return {
      semantic: Array.isArray(parsed.semantic)
        ? parsed.semantic.filter(
            (value): value is string => typeof value === "string",
          )
        : [],
      bubbles: Array.isArray(parsed.bubbles)
        ? parsed.bubbles.filter(isBubble)
        : [],
    };
  } catch (error) {
    if (debug)
      console.warn("[memoraft] Could not parse extraction response", error);
    return { semantic: [], bubbles: [] };
  }
}

export async function processFact(
  db: SqliteDatabase,
  llm: LlmClient,
  conversationId: string,
  fact: string,
  debug: boolean,
): Promise<void> {
  const embedding = await llm.embed(fact);
  const candidates = db
    .prepare(
      `
    SELECT id, memory_text, embedding FROM memories
    WHERE conversation_id = ? AND is_active = 1
  `,
    )
    .all(conversationId) as Array<{
    id: number;
    memory_text: string;
    embedding: string;
  }>;
  const similar = candidates
    .map((memory) => ({
      ...memory,
      score: cosineSimilarity(embedding, parseEmbedding(memory.embedding)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const response = await llm.complete(
    CLASSIFICATION_PROMPT,
    `Candidate fact:\n${fact}\n\nExisting similar memories:\n${similar.map((memory) => `- ID ${memory.id}: ${memory.memory_text}`).join("\n") || "No existing memories found."}\n\nDecide the action.`,
  );
  const decision = parseDecision(response, fact);
  if (debug) console.info(`[memoraft] ${decision.action}: ${fact}`);

  const target = decision.memory_id;
  if (decision.action === "NOOP") return;
  if (decision.action === "DELETE" && target !== null) {
    db.prepare(
      "UPDATE memories SET is_active = 0 WHERE id = ? AND conversation_id = ?",
    ).run(target, conversationId);
    return;
  }
  const text = decision.text ?? fact;
  const storedEmbedding = text === fact ? embedding : await llm.embed(text);
  if (decision.action === "UPDATE" && target !== null) {
    db.prepare(
      `
      UPDATE memories SET memory_text = ?, embedding = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND conversation_id = ?
    `,
    ).run(text, JSON.stringify(storedEmbedding), target, conversationId);
    return;
  }
  if (decision.action === "REPLACE" && target !== null) {
    db.prepare(
      "UPDATE memories SET is_active = 0 WHERE id = ? AND conversation_id = ?",
    ).run(target, conversationId);
  }
  insertMemory(
    db,
    conversationId,
    text,
    storedEmbedding,
    false,
    null,
    0.5,
    null,
  );
}

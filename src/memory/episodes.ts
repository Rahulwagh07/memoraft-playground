import type { SqliteDatabase } from "../storage/sqlite.js";
import { LlmClient } from "../llm.js";
import type { Bubble } from "../types.js";
import { cosineSimilarity, parseEmbedding } from "./utils.js";
import { insertMemory } from "./store.js";

const MAX_CONNECTIONS = 3;
const MIN_CONNECTION_SIMILARITY = 0.6;

export async function createBubble(
  db: SqliteDatabase,
  llm: LlmClient,
  conversationId: string,
  bubble: Bubble,
): Promise<void> {
  const text = bubble.text.trim();
  if (!text) return;
  const embedding = await llm.embed(text);
  const similar = db
    .prepare(
      `
    SELECT id, embedding FROM memories WHERE conversation_id = ? AND is_active = 1
  `,
    )
    .all(conversationId) as Array<{ id: number; embedding: string }>;

  const connections = similar
    .map((memory) => ({
      id: memory.id,
      score: cosineSimilarity(embedding, parseEmbedding(memory.embedding)),
    }))
    .filter((memory) => memory.score >= MIN_CONNECTION_SIMILARITY)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CONNECTIONS);

  const metadata = connections.length
    ? {
        connections: {
          bubble_ids: connections.map((connection) => connection.id),
          scores: Object.fromEntries(
            connections.map((connection) => [
              String(connection.id),
              Number(connection.score.toFixed(3)),
            ]),
          ),
        },
      }
    : null;
  const importance =
    typeof bubble.importance === "number" && Number.isFinite(bubble.importance)
      ? Math.max(0, Math.min(1, bubble.importance))
      : 0.5;

  const bubbleId = insertMemory(
    db,
    conversationId,
    text,
    embedding,
    true,
    new Date().toISOString(),
    importance,
    metadata,
  );

  for (const connection of connections) {
    const existing = db
      .prepare("SELECT memory_metadata FROM memories WHERE id = ?")
      .get(connection.id) as { memory_metadata: string | null } | undefined;
    if (!existing) continue;
    let data: Record<string, unknown> = {};
    try {
      data = existing.memory_metadata
        ? (JSON.parse(existing.memory_metadata) as Record<string, unknown>)
        : {};
    } catch {
      data = {};
    }
    const prior = data.connections as
      { bubble_ids?: number[]; scores?: Record<string, number> } | undefined;
    const bubbleIds = prior?.bubble_ids ?? [];
    const scores = prior?.scores ?? {};
    if (!bubbleIds.includes(bubbleId)) bubbleIds.push(bubbleId);
    scores[String(bubbleId)] = Number(connection.score.toFixed(3));
    data.connections = { bubble_ids: bubbleIds, scores };
    db.prepare("UPDATE memories SET memory_metadata = ? WHERE id = ?").run(
      JSON.stringify(data),
      connection.id,
    );
  }
}

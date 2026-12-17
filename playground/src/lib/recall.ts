import { cosineSimilarity, parseEmbedding } from "../../../src/memory/utils";
import { DatabaseSync } from "node:sqlite";
import { LlmClient } from "../../../src/llm";
import { createBubble } from "../../../src/memory/episodes";
import { insertMemory } from "../../../src/memory/store";
import { searchMemories } from "../../../src/memory/search";
import type { SqliteDatabase } from "../../../src/storage/sqlite";
import type { Memory } from "./memory";

const MS_PER_DAY = 86_400_000;

function connectionScores(metadata: unknown): Record<string, number> {
  if (metadata == null) return {};
  try {
    const scores = (
      JSON.parse(String(metadata)) as { connections?: { scores?: unknown } }
    ).connections?.scores;
    return scores && typeof scores === "object"
      ? (scores as Record<string, number>)
      : {};
  } catch {
    return {};
  }
}

// Each distinct term gets its own vector dimension for this request.
class LocalTerms extends LlmClient {
  private vocabulary = new Map<string, number>();
  override async embed(text: string) {
    const vector: number[] = [];
    for (const term of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []) {
      if (
        /^(i|a|of|on|to|the|like|is|do|what|when|my|for|have|should|and|in|our|me|about|remember|you|at|am|it|prefer)$/.test(
          term,
        )
      )
        continue;
      const id = this.vocabulary.get(term) ?? this.vocabulary.size;
      this.vocabulary.set(term, id);
      vector[id] = 1;
    }
    return Array.from(
      { length: this.vocabulary.size },
      (_, i) => vector[i] ?? 0,
    );
  }
}
export async function recall(
  items: Memory[],
  query: string,
  days: number,
  limit: number,
  links: boolean,
) {
  const sqlite = new DatabaseSync(":memory:");
  // Only the statement interface is used by Memoraft's store, episode and search functions.
  const db = sqlite as unknown as SqliteDatabase;
  const model = new LocalTerms({});
  try {
    db.exec(
      `CREATE TABLE memories(id INTEGER PRIMARY KEY, conversation_id TEXT, memory_text TEXT, embedding TEXT, is_episodic INTEGER, occurred_at TEXT, importance REAL, is_active INTEGER DEFAULT 1, memory_metadata TEXT)`,
    );
    // Establish the full vocabulary before computing cosine distances.
    await model.embed([...items.map((m) => m.text), query].join(" "));
    for (const m of items) {
      if (m.event) await createBubble(db, model, "demo", m);
      else
        insertMemory(
          db,
          "demo",
          m.text,
          await model.embed(m.text),
          false,
          null,
          m.importance,
          null,
        );
    }
    db.prepare("UPDATE memories SET occurred_at=? WHERE is_episodic=1").run(
      new Date(Date.now() - days * MS_PER_DAY).toISOString(),
    );
    const response = await searchMemories(
      db,
      model,
      query,
      "demo",
      limit,
      links,
    );
    const vector = await model.embed(query);
    const rows = sqlite
      .prepare(
        "SELECT id, embedding, memory_metadata FROM memories ORDER BY id",
      )
      .all();
    const inspection = rows.map((row) => ({
      similarity: cosineSimilarity(
        vector,
        parseEmbedding(String(row.embedding)),
      ),
      connections: connectionScores(row.memory_metadata),
    }));
    return { ...response, inspection };
  } finally {
    db.close();
  }
}

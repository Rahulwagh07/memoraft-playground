import type { SqliteDatabase } from "../storage/sqlite.js";

export function insertMemory(
  db: SqliteDatabase,
  conversationId: string,
  text: string,
  embedding: number[],
  episodic: boolean,
  occurredAt: string | null,
  importance: number,
  metadata: unknown,
): number {
  const result = db
    .prepare(
      `
    INSERT INTO memories (conversation_id, memory_text, embedding, is_episodic, occurred_at, importance, memory_metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `,
    )
    .run(
      conversationId,
      text,
      JSON.stringify(embedding),
      episodic ? 1 : 0,
      occurredAt,
      importance,
      metadata === null ? null : JSON.stringify(metadata),
    );
  return Number(result.lastInsertRowid);
}

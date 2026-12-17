import { randomUUID } from "node:crypto";
import { openDatabase } from "./storage/sqlite.js";
import type { SqliteDatabase } from "./storage/sqlite.js";
import { LlmClient } from "./llm.js";
import { createBubble } from "./memory/episodes.js";
import { extractMemories, processFact } from "./memory/extraction.js";
import { searchMemories } from "./memory/search.js";
import { SUMMARY_PROMPT } from "./prompts.js";
import type {
  AddResult,
  ConversationMessage,
  MemoraftOptions,
  SearchResponse,
} from "./types.js";

const SUMMARY_TRIGGER_COUNT = 20;
const MAX_SUMMARY_MESSAGES = 200;

export class Memoraft {
  private readonly db: SqliteDatabase;
  private readonly ownsDatabase: boolean;
  private readonly llm: LlmClient;
  private readonly debug: boolean;

  constructor(options: MemoraftOptions = {}) {
    this.debug =
      options.debug ??
      ["true", "1", "yes"].includes((process.env.DEBUG ?? "").toLowerCase());
    this.ownsDatabase = options.database === undefined;
    this.db =
      options.database ??
      openDatabase(options.databasePath ?? process.env.DATABASE_PATH);
    this.llm = new LlmClient(options);
  }

  createConversation(id?: string | number): string {
    const conversationId = id === undefined ? randomUUID() : String(id);
    this.db
      .prepare("INSERT OR IGNORE INTO conversations (id) VALUES (?)")
      .run(conversationId);
    return conversationId;
  }

  async add(
    messages: ConversationMessage[],
    conversationId: string | number,
  ): Promise<AddResult> {
    if (messages.length < 2) return { semantic: [], bubbles: [] };

    const pair = messages.slice(-2);
    const userMessage = pair[0];
    const assistantMessage = pair[1];
    if (!userMessage || !assistantMessage) return { semantic: [], bubbles: [] };
    if (userMessage.role !== "user" || assistantMessage.role !== "assistant") {
      throw new Error(
        "add() expects the final two messages to be a user/assistant pair",
      );
    }

    const id = this.createConversation(conversationId);

    const summary = this.db
      .prepare(
        "SELECT summary_text FROM conversation_summary WHERE conversation_id = ?",
      )
      .get(id) as { summary_text: string } | undefined;
    const recent = this.db
      .prepare(
        `
      SELECT sender, message_text FROM messages WHERE conversation_id = ?
      ORDER BY timestamp DESC, id DESC LIMIT 10
    `,
      )
      .all(id) as Array<{ sender: string; message_text: string }>;
    const latest = pair
      .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
      .join("\n");
    const recentText = recent
      .reverse()
      .map(
        (message) => `${message.sender.toUpperCase()}: ${message.message_text}`,
      )
      .join("\n");
    const extraction = await extractMemories(
      this.llm,
      latest,
      summary?.summary_text ?? "",
      recentText,
      this.debug,
    );

    const insertMessage = this.db.prepare(
      "INSERT INTO messages (conversation_id, sender, message_text) VALUES (?, ?, ?)",
    );
    this.db.transaction(() => {
      insertMessage.run(id, userMessage.role, userMessage.content);
      insertMessage.run(id, assistantMessage.role, assistantMessage.content);
    })();

    for (const fact of extraction.semantic) {
      await processFact(this.db, this.llm, id, fact, this.debug);
    }
    for (const bubble of extraction.bubbles) {
      await createBubble(this.db, this.llm, id, bubble);
    }
    await this.maybeSummarize(id);

    return {
      semantic: extraction.semantic,
      bubbles: extraction.bubbles.map((bubble) => bubble.text),
    };
  }

  search(
    query: string,
    conversationId: string | number,
    limit = 10,
    includeConnections = true,
  ): Promise<SearchResponse> {
    return searchMemories(
      this.db,
      this.llm,
      query,
      String(conversationId),
      limit,
      includeConnections,
    );
  }

  async update(
    memoryId: number,
    text: string,
  ): Promise<{ memory_id: number; memory: string }> {
    const row = this.db
      .prepare("SELECT id FROM memories WHERE id = ? AND is_active = 1")
      .get(memoryId) as { id: number } | undefined;
    if (!row) throw new Error(`Memory ${memoryId} not found`);
    const embedding = await this.llm.embed(text);
    this.db
      .prepare(
        `
      UPDATE memories SET memory_text = ?, embedding = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `,
      )
      .run(text, JSON.stringify(embedding), memoryId);
    return { memory_id: memoryId, memory: text };
  }

  delete(memoryId: number): { deleted_memory_id: number } {
    const result = this.db
      .prepare(
        "UPDATE memories SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND is_active = 1",
      )
      .run(memoryId);
    if (result.changes === 0) throw new Error(`Memory ${memoryId} not found`);
    return { deleted_memory_id: memoryId };
  }

  close(): void {
    if (this.ownsDatabase) this.db.close();
  }

  private async maybeSummarize(conversationId: string): Promise<void> {
    const count = this.db
      .prepare(
        "SELECT COUNT(*) AS count FROM messages WHERE conversation_id = ?",
      )
      .get(conversationId) as { count: number };
    if (count.count === 0 || count.count % SUMMARY_TRIGGER_COUNT !== 0) return;
    const messages = this.db
      .prepare(
        `
      SELECT sender, message_text FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC, id ASC LIMIT ?
    `,
      )
      .all(conversationId, MAX_SUMMARY_MESSAGES) as Array<{
      sender: string;
      message_text: string;
    }>;
    const summary = await this.llm.complete(
      SUMMARY_PROMPT,
      messages
        .map(
          (message) =>
            `${message.sender.toUpperCase()}: ${message.message_text}`,
        )
        .join("\n"),
      0.2,
    );
    this.db
      .prepare(
        `
      INSERT INTO conversation_summary (conversation_id, summary_text, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(conversation_id) DO UPDATE SET summary_text = excluded.summary_text, updated_at = CURRENT_TIMESTAMP
    `,
      )
      .run(conversationId, summary.trim());
  }
}

import type { SqliteDatabase } from "./storage/sqlite.js";

export type LlmProvider = "openai" | "openrouter";
export type MessageRole = "user" | "assistant";

export interface ConversationMessage {
  role: MessageRole;
  content: string;
}

export interface MemoraftOptions {
  apiKey?: string;
  openaiApiKey?: string;
  openrouterApiKey?: string;
  provider?: LlmProvider;
  model?: string;
  embeddingModel?: string;
  databasePath?: string;
  database?: SqliteDatabase;
  debug?: boolean;
}

export interface Bubble {
  text: string;
  importance?: number;
}

export interface AddResult {
  semantic: string[];
  bubbles: string[];
}

export interface SearchResult {
  memory_id: number;
  memory: string;
  type: "semantic" | "bubble" | "connected";
  occurred_at: string | null;
  score: number;
  connections: number[];
}

export interface SearchResponse {
  query: string;
  total: number;
  results: SearchResult[];
}

export interface MemoryRecord {
  id: number;
  conversation_id: string;
  memory_text: string;
  embedding: number[];
  is_episodic: number;
  occurred_at: string | null;
  importance: number;
  is_active: number;
  memory_metadata: string | null;
}

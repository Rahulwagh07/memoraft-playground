import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

interface SqliteStatement {
  run(...parameters: unknown[]): {
    changes: number;
    lastInsertRowid: number | bigint;
  };
  get(...parameters: unknown[]): unknown;
  all(...parameters: unknown[]): unknown[];
}

export interface SqliteDatabase {
  prepare(sql: string): SqliteStatement;
  transaction<T extends (...args: never[]) => unknown>(callback: T): T;
  exec(sql: string): void;
  close(): void;
}

interface DatabaseConstructor {
  new (filename: string): SqliteDatabase;
}

const require = createRequire(import.meta.url);
const Database: DatabaseConstructor = process.versions.bun
  ? (require("bun:sqlite").Database as DatabaseConstructor)
  : (require("better-sqlite3") as DatabaseConstructor);

export function openDatabase(databasePath?: string): SqliteDatabase {
  const filename =
    databasePath ?? path.join(os.homedir(), ".memoraft", "memory.db");
  if (filename !== ":memory:") {
    fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  }

  const db = new Database(filename);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant')),
      message_text TEXT NOT NULL,
      timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS messages_conversation_timestamp
      ON messages(conversation_id, timestamp);
    CREATE TABLE IF NOT EXISTS conversation_summary (
      conversation_id TEXT PRIMARY KEY REFERENCES conversations(id) ON DELETE CASCADE,
      summary_text TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS memories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      memory_text TEXT NOT NULL,
      embedding TEXT NOT NULL,
      is_episodic INTEGER NOT NULL DEFAULT 0,
      occurred_at TEXT,
      importance REAL NOT NULL DEFAULT 0.5,
      is_active INTEGER NOT NULL DEFAULT 1,
      memory_metadata TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS memories_conversation_active
      ON memories(conversation_id, is_active);
  `);
  return db;
}

# Memoraft

Memoraft is a persistent memory library for AI applications. It extracts useful facts and time-bound events from conversations, stores them in SQLite, and retrieves relevant memories for later turns.

## Features

- **Semantic memories** for stable facts and preferences
- **Episodic memories** for time-bound events and active work
- **Semantic search** using embeddings and cosine similarity
- **Memory connections** between related episodic and semantic memories
- **Fact updates** that can replace outdated or conflicting memories
- **OpenAI and OpenRouter** support for extraction and embeddings
- **SQLite storage** on the local machine

Memoraft sends conversation content to the configured provider for memory extraction and sends queries and memories for embedding. Provider usage may incur API costs.

## Install from source

```bash
bun install
```

## Configure

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=your-openai-api-key
OPENROUTER_API_KEY=your-openai-api-key
```

OpenAI is the default provider. If `OPENROUTER_API_KEY` is set and `LLM_PROVIDER` is unset, Memoraft selects OpenRouter automatically. To select it explicitly:

```env
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=your-openrouter-api-key
```

Configuration options:

| Option                                       | Default                                                          | Description                                                                  |
| -------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `provider` / `LLM_PROVIDER`                  | `openai` (or `openrouter` when only `OPENROUTER_API_KEY` is set) | `openai` or `openrouter`                                                     |
| `apiKey`, `openaiApiKey`, `openrouterApiKey` | Provider environment variable                                    | API key; environment variables are `OPENAI_API_KEY` and `OPENROUTER_API_KEY` |
| `model` / `LLM_MODEL`                        | `gpt-4o-mini` (OpenAI) or `openai/gpt-4o-mini` (OpenRouter)      | Chat model used for extraction and summaries                                 |
| `embeddingModel` / `EMBEDDING_MODEL`         | `text-embedding-3-small`                                         | Embedding model                                                              |
| `databasePath` / `DATABASE_PATH`             | `~/.memoraft/memory.db`                                          | SQLite database file                                                         |
| `debug` / `DEBUG`                            | `false`                                                          | Enable extraction and classification logs (`true`, `1`, or `yes`)            |

Options passed to `new Memoraft()` take precedence over environment variables.

## Quick start

This example uses the source export and Bun. It shows the integration pattern: search before calling your chat model, include the retrieved memories in the prompt, and save the user/assistant exchange afterward.

```ts
import "dotenv/config";
import OpenAI from "openai";
import { Memoraft } from "./src/index.js";

const openai = new OpenAI();
const memory = new Memoraft();
const conversationId = memory.createConversation();

async function chat(userText: string): Promise<string> {
  const recalled = await memory.search(userText, conversationId, 5);
  const memoryContext = recalled.results
    .map((result) => `- ${result.memory}`)
    .join("\n");

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `Relevant memories:\n${memoryContext || "No relevant memories found."}`,
      },
      { role: "user", content: userText },
    ],
  });

  const answer = response.choices[0]?.message.content ?? "";

  await memory.add(
    [
      { role: "user", content: userText },
      { role: "assistant", content: answer },
    ],
    conversationId,
  );

  return answer;
}

try {
  console.log(await chat("I prefer TypeScript for backend services."));
} finally {
  memory.close();
}
```

Run a script containing this example with:

```bash
bun run example.ts
```

Keep the same `conversationId` for each turn in a conversation. Persist that ID in your application if the conversation must continue after a restart. Memoraft does not automatically integrate with an agent or add recalled memories to its prompt; your application handles those steps.

## How it works

### Add memories

`add()` processes the last user/assistant pair in the messages you provide. It extracts semantic facts and episodic memories, embeds them, and stores them in SQLite. Semantic facts are compared with existing memories so outdated or duplicate facts can be handled. Conversation summaries are refreshed periodically as messages accumulate.

```ts
const result = await memory.add(
  [
    { role: "user", content: "I prefer TypeScript for backend services." },
    { role: "assistant", content: "I'll keep that in mind." },
  ],
  conversationId,
);

console.log(result.semantic);
console.log(result.bubbles);
```

`add()` expects at least two messages and uses the final pair. It returns the extracted semantic facts and episodic memories (called `bubbles` in the API).

### Search memories

```ts
const result = await memory.search(
  "What language should I use for a backend service?",
  conversationId,
  5,
);

for (const item of result.results) {
  console.log(item.type, item.memory, item.score);
}
```

Search embeds the query and ranks active memories for that conversation. Episodic memories are weighted by recency and importance. Related connected memories can also be included.

## Conversation scope

Memories are scoped by `conversationId`, not by a separate user or project identifier. Use the same ID to search memories saved for that conversation. A database can contain many conversations, but a search only returns memories for the supplied ID.

There is no built-in project-wide or cross-conversation memory scope yet. If you reuse one ID across separate chats, they will share memory and conversation history; use that only if this behavior is intended.

## API reference

### `new Memoraft(options?)`

Creates a Memoraft instance and opens the configured SQLite database.

### `createConversation(id?)`

Creates a conversation ID, or registers and returns the supplied string or numeric ID.

### `add(messages, conversationId)`

Extracts and stores memories from the last user/assistant pair. Returns `{ semantic, bubbles }`.

### `search(query, conversationId, limit?, includeConnections?)`

Searches memories for the conversation. `limit` defaults to `10`; `includeConnections` defaults to `true`.

### `update(memoryId, text)`

Updates an active memory and regenerates its embedding.

### `delete(memoryId)`

Soft-deletes an active memory. It is excluded from future searches.

### `close()`

Closes the SQLite database. Call this when the application is shutting down.

## Development

```bash
bun run lint
bun run typecheck
bun test
bun run build
```

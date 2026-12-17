# Memoraft web playground

Use Bun and Node.js 24 or newer with the Memoraft checkout alongside this folder, as for the CLI. Install the sibling project's dependencies first. The web build imports the search, episode and storage helpers from its TypeScript source.

```sh
bun install
bun run dev
```

Visit http://localhost:3000. Use `bun run build` and `bun run serve` for production. The existing `bun run start` launches the CLI.

Run `bun run lint` and `bun run typecheck` for static checks. With the web server running, run `bun test test/recall.test.ts`. Set TEST_ORIGIN to target another local port.

## Live mode

Open /playground and choose Live. Run the server from this checkout with Bun on PATH. The local server starts a Bun worker for each request so Memoraft uses its built-in Bun SQLite driver. Keep the server on loopback. This is a single-user tool. Anyone with access to this local server can use the same conversations and API credits.

Set OPENROUTER_API_KEY in .env and restart Next after changing it. CHAT_MODEL selects the chat model, LLM_MODEL selects the SDK extraction model and serves as the chat fallback. Both default to openai/gpt-4o-mini. MAX_COMPLETION_TOKENS limits chat and memory completions. When unset, chat allows 4096 tokens and the Bun worker supplies 1024 for SDK calls that omit a limit. The SDK handles its own extraction and embedding requests using EMBEDDING_MODEL (default openai/text-embedding-3-small).

Sending a message uses Memoraft search when memories exist. OpenRouter receives the message, recent history and recalled context. Memoraft then processes the exchange with add. Extraction candidates can be merged, replaced or skipped. The saved list shows active records. Search by meaning runs on submit and does not add a turn. Provider requests may incur charges.

The SDK writes to DATABASE_PATH (default ./.memoraft/memory.db). Use a file path, since each request reopens the database. Personal and Work use separate conversation IDs prefixed with web:personal: and web:work: followed by MEMORAFT_CONVERSATION_ID or playground. The UI shows the latest 40 messages and sends up to 10 prior messages with each chat. Browser storage is used only for simulation and theme selection.

Run bun test with the server running to include the live SDK test. It uses a temporary SQLite file and mocks the provider transport without spending credits.

## Simulated mode

The browser stores up to 25 memories per conversation in local storage. Each search sends the current list and query to the same server. A request creates a fresh in-memory SQLite table, rebuilds memories in list order, calls Memoraft's search and closes the database. Changing the list rebuilds connections. Elapsed time applies equally to all events.

In Auto mode, a message ending in a question mark runs recall. Other messages split at sentence boundaries and newlines. Time words mark events. Explicit types keep the whole message together. The preview and Pip's replies are rule-based. Switch conversations to isolate lists. The numbered links show cosine similarity between stored memories and jump to the other end of a connection. The local embedding adapter uses binary term vectors, so similar meanings with different words can score zero. Use the CLI for model-powered extraction, conflict resolution, embeddings and persistent SQLite history. The web playground never needs provider credentials.

Try the Coffee query, turn off connections and move the time slider. The recent event starts ahead, then the enduring preference overtakes it.

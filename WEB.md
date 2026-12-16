# Memoraft web playground

Use Bun and Node.js 24 or newer with the Memoraft checkout alongside this folder, as for the CLI. Install the sibling project's dependencies first. The web build imports the search, episode and storage helpers from its TypeScript source.

```sh
bun install
bun run dev
```

Visit http://localhost:3000. Use `bun run build` and `bun run serve` for production. The existing `bun run start` launches the CLI.

Run `bun run lint` and `bun run typecheck` for static checks. With the web server running, run `bun test test/recall.test.ts`. Set TEST_ORIGIN to target another local port.

## What the demo runs

The browser stores up to 25 memories per conversation in local storage. Each search sends the current list and query to the same server. A request creates a fresh in-memory SQLite table, rebuilds memories in list order, calls Memoraft's search and closes the database. Changing the list rebuilds connections. Elapsed time applies equally to all events.

In Auto mode, a message ending in a question mark runs recall. Other messages split at sentence boundaries and newlines. Time words mark events. Explicit types keep the whole message together. The preview and Pip's replies are rule-based. Switch conversations to isolate lists. The numbered links show cosine similarity between stored memories and jump to the other end of a connection. The local embedding adapter uses binary term vectors, so similar meanings with different words can score zero. Use the CLI for model-powered extraction, conflict resolution, embeddings and persistent SQLite history. The web playground never needs provider credentials.

Try the Coffee query, turn off connections and move the time slider. The recent event starts ahead, then the enduring preference overtakes it.

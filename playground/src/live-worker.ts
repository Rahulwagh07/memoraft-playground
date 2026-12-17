import { live } from "./lib/live";
import { limitCompletions } from "./lib/completion-limit";

// This process handles a single request, isolated from Next and the CLI.
const limit = Number(process.env.MAX_COMPLETION_TOKENS);
globalThis.fetch = limitCompletions(
  globalThis.fetch,
  Number.isSafeInteger(limit) && limit > 0 ? limit : 1024,
);

const BILLING_PATTERN = /credit|billing|insufficient|quota|payment/i;

try {
  const data = await Bun.stdin.json();
  console.log(JSON.stringify(await live(data)));
} catch (error) {
  const status = (error as { status?: number })?.status;
  const raw = error instanceof Error ? error.message : String(error);
  const message =
    status === 402 || BILLING_PATTERN.test(raw)
      ? "OpenRouter billing problem: check your credits or token limit. Try simulated mode instead."
      : status === 401
        ? "OpenRouter rejected the server key."
        : status === 429
          ? "OpenRouter rate limit reached. Try again later."
          : "Live request failed. Check the model, connection and SQLite path.";
  console.log(JSON.stringify({ error: message }));
}

import { live } from "./lib/live";
try {
  const data = await Bun.stdin.json();
  console.log(JSON.stringify(await live(data)));
} catch (error) {
  const status = (error as { status?: number })?.status;
  const message =
    status === 402
      ? "Insufficient OpenRouter credits. Check your balance or token limit."
      : status === 401
        ? "OpenRouter rejected the server key."
        : status === 429
          ? "OpenRouter rate limit reached. Try again later."
          : "Live request failed. Check the model, connection and SQLite path.";
  console.log(JSON.stringify({ error: message }));
}

import { expect, test } from "bun:test";
import { limitCompletions } from "../src/lib/completion-limit";

test("worker supplies a limit only for unbounded OpenRouter completions", async () => {
  const bodies: unknown[] = [];
  const transport = limitCompletions(
    (async (_url, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return new Response();
    }) as typeof fetch,
    1024,
  );
  const base = "https://openrouter.ai/api/v1/";
  for (const body of [
    { model: "test" },
    { max_tokens: 55 },
    { max_completion_tokens: 42 },
  ]) {
    await transport(base + "chat/completions", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }
  await transport(base + "embeddings", { method: "POST", body: "{}" });
  expect(bodies).toEqual([
    { model: "test", max_tokens: 1024 },
    { max_tokens: 55 },
    { max_completion_tokens: 42 },
    {},
  ]);
});

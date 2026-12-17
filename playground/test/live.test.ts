import { test, expect, spyOn } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { live } from "../src/lib/live";

async function removeTempDir(dir: string) {
  for (let retries = 5; ; retries--) {
    try {
      rmSync(dir, { recursive: true, force: true });
      return;
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (
        !["EBUSY", "EPERM", "ENOTEMPTY"].includes(code ?? "") ||
        retries === 0
      )
        throw error;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}

test("SDK persists exchanges, extracts linked memories and recalls them across requests", async () => {
  const dir = mkdtempSync(join(tmpdir(), "raft-test-"));
  const path = process.env.DATABASE_PATH,
    key = process.env.OPENROUTER_API_KEY;
  process.env.DATABASE_PATH = join(dir, "test.db");
  process.env.OPENROUTER_API_KEY = "test-only";
  const prompts: string[] = [];
  const mock = spyOn(globalThis, "fetch").mockImplementation((async (
    url,
    options,
  ) => {
    const body = JSON.parse(String(options?.body));
    if (String(url).endsWith("/embeddings")) {
      return Response.json({
        data: [
          {
            embedding: Buffer.from(new Float32Array([1, 0]).buffer).toString(
              "base64",
            ),
          },
        ],
      });
    }
    const prompt = body.messages[0].content;
    prompts.push(prompt);
    const content = prompt.includes("extract long-term")
      ? JSON.stringify({
          semantic: ["User likes espresso"],
          bubbles: [{ text: "Espresso on Friday", importance: 0.8 }],
        })
      : prompt.includes("manage a user")
        ? '{"action":"ADD"}'
        : "Of course.";
    return Response.json({
      choices: [{ message: { role: "assistant", content } }],
    });
  }) as typeof fetch);
  try {
    const scope = "personal";
    const chat = await live({
      scope,
      action: "chat",
      text: "I like espresso. Espresso on Friday.",
    });
    expect(chat.warning).toBeUndefined();
    expect(chat.memories).toHaveLength(2);
    expect(chat.extracted?.semantic).toEqual(["User likes espresso"]);
    const search = await live({ scope, action: "search", text: "caffeine" });
    expect(search.messages).toHaveLength(2);
    expect(search.results[0]?.connections).toHaveLength(1);
    expect(search.results[0]?.type).toBe("bubble");
    expect(
      (await live({ scope: "work", action: "load", text: "" })).memories,
    ).toEqual([]);
    await live({ scope, action: "chat", text: "What drink?" });
    expect(
      prompts.some(
        (p) =>
          p.includes("Recalled memories") && p.includes("User likes espresso"),
      ),
    ).toBe(true);
  } finally {
    mock.mockRestore();
    if (path === undefined) delete process.env.DATABASE_PATH;
    else process.env.DATABASE_PATH = path;
    if (key === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = key;
    await removeTempDir(dir);
  }
});

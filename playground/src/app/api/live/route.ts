import { execFile } from "node:child_process";
import type { RequestData, LiveResult } from "@/lib/live";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 32000;
const MAX_QUEUED_REQUESTS = 10;
const tails = new Map<string, Promise<unknown>>();
const queued = new Map<string, number>();

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

// Serialize requests per conversation so chats, searches and reloads
// never read or write the same SQLite state concurrently.
function enqueue<T>(scope: string, task: () => Promise<T>): Promise<T> {
  const tail = tails.get(scope) ?? Promise.resolve();
  const result = tail.then(task, task);
  tails.set(
    scope,
    result.then(
      () => undefined,
      () => undefined,
    ),
  );
  return result;
}

function run(request: RequestData) {
  return new Promise<LiveResult | { error: string }>((resolve, reject) => {
    const worker = execFile(
      "bun",
      ["src/live-worker.ts"],
      { timeout: 120000, maxBuffer: 4 * 1024 * 1024 },
      (error, output) => {
        if (error) return reject(error);
        try {
          resolve(JSON.parse(output));
        } catch {
          reject(new Error("Invalid SDK response"));
        }
      },
    );
    worker.stdin?.on("error", reject);
    worker.stdin?.end(JSON.stringify(request));
  });
}

export async function POST(req: Request) {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  if (
    !host ||
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    (origin !== "http://" + host && origin !== "https://" + host)
  )
    return fail("Open the playground on localhost to use live mode.", 403);
  const contentLength = Number(req.headers.get("content-length"));
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    (req.headers.has("content-length") &&
      (!Number.isFinite(contentLength) || contentLength > MAX_BODY_BYTES))
  )
    return fail("Invalid request.", 400);
  const body = await req.json().catch(() => null);
  const { action, scope, text = "" } = body ?? {};

  if (
    !["load", "chat", "search"].includes(action) ||
    !["personal", "work"].includes(scope) ||
    typeof text !== "string" ||
    text.length > 4000 ||
    (action !== "load" && !text.trim())
  )
    return fail("Invalid message or conversation.", 400);

  if ((queued.get(scope) ?? 0) >= MAX_QUEUED_REQUESTS)
    return fail("This conversation has too many pending requests.", 429);
  queued.set(scope, (queued.get(scope) ?? 0) + 1);

  try {
    return await enqueue(scope, async () => {
      try {
        const data = await run({ action, scope, text: text.trim() });
        if ("error" in data) return fail(data.error, 502);
        return Response.json(data, {
          headers: { "Cache-Control": "no-store" },
        });
      } catch {
        return fail(
          "Could not run Memoraft. Check Bun and reload the conversation before retrying.",
          503,
        );
      }
    });
  } finally {
    queued.set(scope, (queued.get(scope) ?? 1) - 1);
  }
}

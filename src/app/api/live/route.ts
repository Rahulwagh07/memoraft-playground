import { execFile } from "node:child_process";
import type { RequestData, LiveResult } from "@/lib/live";

export const runtime = "nodejs";
const busy = new Set<string>();
function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

// Bun runs the sibling SDK directly with its built-in SQLite driver.
// Use stdin so chat data never appears in process arguments.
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
  if (
    !host ||
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    req.headers.get("origin") !== "http://" + host
  )
    return fail("Open the playground on localhost to use live mode.", 403);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length") ?? Infinity) > 32000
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
  if (busy.has(scope))
    return fail("This conversation is busy. Try again in a moment.", 409);
  if (action !== "load") busy.add(scope);
  try {
    const data = await run({ action, scope, text: text.trim() });
    if ("error" in data) return fail(data.error, 502);
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail(
      "Could not run Memoraft. Check Bun and reload the conversation before retrying.",
      503,
    );
  } finally {
    if (action !== "load") busy.delete(scope);
  }
}

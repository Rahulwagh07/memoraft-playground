import { validMemory } from "@/lib/memory";
import { recall } from "@/lib/recall";

export async function POST(req: Request) {
  const invalid = () => new Response("Invalid memory search", { status: 400 });
  const contentLength = Number(req.headers.get("content-length"));
  if (
    req.headers.has("content-length") &&
    (!Number.isFinite(contentLength) || contentLength > 64000)
  ) {
    return invalid();
  }

  const data = await req.json().catch(() => null);
  if (!data) return invalid();
  const { items, query, days, limit, links } = data;
  if (
    !Array.isArray(items) ||
    items.length > 25 ||
    !items.every(validMemory) ||
    typeof query !== "string" ||
    !query.trim() ||
    query.length > 200 ||
    !Number.isInteger(days) ||
    days < 0 ||
    days > 90 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 10 ||
    typeof links !== "boolean"
  )
    return invalid();
  return Response.json(await recall(items, query, days, limit, links));
}

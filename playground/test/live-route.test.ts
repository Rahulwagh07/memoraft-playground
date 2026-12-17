import { test, expect } from "bun:test";
import { POST } from "../src/app/api/live/route";

function request(data: unknown, origin = "http://localhost:3011") {
  const body = JSON.stringify(data);
  return POST(
    new Request("http://localhost:3011/api/live", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": String(body.length),
        host: "localhost:3011",
        origin,
      },
      body,
    }),
  );
}
test("live route rejects foreign origins and arbitrary conversation IDs", async () => {
  expect(
    (await request({ action: "load", scope: "work" }, "https://example.org"))
      .status,
  ).toBe(403);
  expect((await request({ action: "load", scope: "cli" })).status).toBe(400);
  expect(
    (await request({ action: "chat", scope: "work", text: " " })).status,
  ).toBe(400);
});

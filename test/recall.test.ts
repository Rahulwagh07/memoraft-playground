import { expect, test } from "bun:test";
import { starter } from "../src/lib/memory";

const url = new URL(
  "/api/recall",
  process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000",
);
function search(overrides: Record<string, unknown> = {}) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: starter,
      query: "coffee",
      limit: 1,
      days: 0,
      links: true,
      ...overrides,
    }),
  });
}

test("recall expands a single ranked event with a connected preference", async () => {
  const { results } = await (await search()).json();
  expect(results[0].type).toBe("bubble");
  expect(results[1].type).toBe("connected");
  expect(results[1].memory).toBe(starter[0].text);
  expect((await (await search({ links: false })).json()).total).toBe(1);
});

test("time changes the ranking without aging facts", async () => {
  const { results } = await (await search({ days: 90, limit: 2 })).json();
  expect(results[0].type).toBe("semantic");
  expect(results[0].score).toBeCloseTo(0.35355, 3);
  expect(results[1].score).toBeLessThan(0.01);
});

test("requests are isolated and reject invalid controls", async () => {
  expect((await (await search({ items: [] })).json()).total).toBe(0);
  expect((await search({ days: -1 })).status).toBe(400);
  expect((await search({ items: [{ text: 42 }] })).status).toBe(400);
});

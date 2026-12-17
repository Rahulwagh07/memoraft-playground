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

test("inspector reports bidirectional links and unweighted similarity", async () => {
  const { inspection, results } = await (
    await search({ links: false, days: 30 })
  ).json();
  expect(inspection[0].connections["2"]).toBeCloseTo(Math.sqrt(2 / 3), 3);
  expect(inspection[1].connections["1"]).toBe(inspection[0].connections["2"]);
  expect(inspection[2].connections).toEqual({});
  expect(inspection[0].similarity).toBeCloseTo(Math.SQRT1_2, 5);
  expect(results[0].score).toBeCloseTo(inspection[0].similarity * 0.5, 3);
});

test("editing the preference rebuilds event links", async () => {
  const items = [{ ...starter[0], text: "I like matcha." }, starter[1]];
  const { inspection, total } = await (await search({ items })).json();
  expect(inspection[1].connections).toEqual({});
  expect(total).toBe(1);
});

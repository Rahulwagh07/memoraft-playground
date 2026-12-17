import { test, expect } from "bun:test";
import { preview } from "../src/lib/memory";

test("automatic preview splits facts and events", () => {
  expect(
    preview(" I like matcha. Matcha on Tuesday.\n  ", "Auto", 0.7),
  ).toEqual([
    { text: "I like matcha.", event: false, importance: 0.7 },
    { text: "Matcha on Tuesday.", event: true, importance: 0.7 },
  ]);
});

test("manual types override time words and preserve multiline text", () => {
  expect(preview("Friday.\nCoffee.", "Semantic", 0.5)).toEqual([
    { text: "Friday.\nCoffee.", event: false, importance: 0.5 },
  ]);
  expect(preview("  ", "Auto", 0.5)).toEqual([]);
});

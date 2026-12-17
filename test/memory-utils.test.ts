import { describe, expect, test } from "bun:test";
import {
  cosineSimilarity,
  parseDecision,
  parseEmbedding,
} from "../src/memory/utils.js";

describe("memory utilities", () => {
  test("scores cosine similarity and handles empty vectors", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBe(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
    expect(cosineSimilarity([], [])).toBe(0);
  });

  test("parses stored embeddings", () => {
    expect(parseEmbedding("[0.25,0.75]")).toEqual([0.25, 0.75]);
  });

  test("falls back to adding a fact when a decision is malformed", () => {
    expect(parseDecision("not json", "User likes tea")).toEqual({
      action: "ADD",
      memory_id: null,
      text: "User likes tea",
    });
  });
});

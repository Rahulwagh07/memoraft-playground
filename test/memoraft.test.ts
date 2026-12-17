import { describe, expect, test } from "bun:test";
import { Memoraft } from "../src/index.js";

describe("Memoraft", () => {
  test("creates generated and explicit conversation IDs", () => {
    const memory = new Memoraft({ databasePath: ":memory:" });
    try {
      const generated = memory.createConversation();
      expect(generated).toBeString();
      expect(memory.createConversation(42)).toBe("42");
      expect(memory.createConversation("custom-id")).toBe("custom-id");
      expect(memory.createConversation("custom-id")).toBe("custom-id");
    } finally {
      memory.close();
    }
  });

  test("returns an empty result without calling an LLM for incomplete pairs", async () => {
    const memory = new Memoraft({ databasePath: ":memory:" });
    try {
      await expect(
        memory.add([{ role: "user", content: "Hello" }], "conversation"),
      ).resolves.toEqual({ semantic: [], bubbles: [] });
    } finally {
      memory.close();
    }
  });

  test("reports missing memories when deleting", () => {
    const memory = new Memoraft({ databasePath: ":memory:" });
    try {
      expect(() => memory.delete(999)).toThrow("Memory 999 not found");
    } finally {
      memory.close();
    }
  });
});

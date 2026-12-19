import { describe, expect, it } from "vitest";
import { MAX_TITLE_LENGTH, validateDocumentTitle } from "./validate";

describe("validateDocumentTitle", () => {
  it("accepts a normal title and trims whitespace", () => {
    const result = validateDocumentTitle("  Meeting notes  ");
    expect(result).toEqual({ ok: true, title: "Meeting notes" });
  });

  it("rejects an empty title", () => {
    expect(validateDocumentTitle("")).toMatchObject({ ok: false });
    expect(validateDocumentTitle("   ")).toMatchObject({ ok: false });
  });

  it("rejects a title over the length cap", () => {
    const result = validateDocumentTitle("a".repeat(MAX_TITLE_LENGTH + 1));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain(`${MAX_TITLE_LENGTH}`);
    }
  });
});

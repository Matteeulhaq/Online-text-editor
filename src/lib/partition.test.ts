import { describe, expect, it } from "vitest";
import { partitionAccessible, type AccessibleDocument } from "./partition";
import type { ShareRole } from "./permissions";

function row(overrides: Partial<{
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  shares: { userId: string; role: ShareRole }[];
}> = {}) {
  return {
    id: overrides.id ?? "doc-1",
    title: overrides.title ?? "A doc",
    updatedAt: new Date("2026-12-19T00:00:00Z"),
    ownerId: overrides.ownerId ?? "owner-1",
    owner: { name: overrides.ownerName ?? "Owner" },
    shares: overrides.shares ?? [],
  };
}

describe("partitionAccessible", () => {
  it("puts owned documents in the owned bucket", () => {
    const { owned, shared } = partitionAccessible([row({ ownerId: "me" })], "me");
    expect(owned).toHaveLength(1);
    expect(owned[0]).toMatchObject({ id: "doc-1", accessSource: "owned", myRole: null });
    expect(shared).toHaveLength(0);
  });

  it("puts shared documents in the shared bucket with owner and role", () => {
    const { owned, shared } = partitionAccessible(
      [row({ ownerId: "owner-1", ownerName: "Alex", shares: [{ userId: "me", role: "EDITOR" }] })],
      "me",
    );
    expect(owned).toHaveLength(0);
    expect(shared[0]).toMatchObject({
      accessSource: "shared",
      ownerName: "Alex",
      myRole: "EDITOR",
    });
  });

  it("drops rows where the user has neither ownership nor a share", () => {
    const { owned, shared } = partitionAccessible([row()], "stranger");
    expect(owned).toHaveLength(0);
    expect(shared).toHaveLength(0);
  });

  it("prefers owned when a row matches both (harmless impossible case)", () => {
    const { owned, shared } = partitionAccessible(
      [row({ ownerId: "me", shares: [{ userId: "me", role: "VIEWER" }] })],
      "me",
    );
    expect(owned).toHaveLength(1);
    expect(shared).toHaveLength(0);
  });

  it("returns empty buckets for empty input", () => {
    const { owned, shared } = partitionAccessible([], "me");
    expect(owned).toEqual([]);
    expect(shared).toEqual([]);
  });

  it("keeps the full AccessibleDocument shape", () => {
    const { shared } = partitionAccessible(
      [row({ shares: [{ userId: "me", role: "VIEWER" }] })],
      "me",
    );
    const doc: AccessibleDocument = shared[0];
    expect(Object.keys(doc).sort()).toEqual(
      ["accessSource", "id", "myRole", "ownerName", "title", "updatedAt"],
    );
  });
});

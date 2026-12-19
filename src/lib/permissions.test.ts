import { describe, expect, it } from "vitest";
import { resolveAccess } from "./permissions";

const doc = { userId: "user-1", docOwnerId: "owner-1" };

describe("resolveAccess", () => {
  it("grants the owner full access", () => {
    expect(resolveAccess({ ...doc, userId: "owner-1", shares: [] })).toEqual({
      isOwner: true,
      canView: true,
      canEdit: true,
    });
  });

  it("lets an EDITOR share view and edit but not own", () => {
    const access = resolveAccess({
      ...doc,
      shares: [{ userId: "user-1", role: "EDITOR" }],
    });
    expect(access).toEqual({ isOwner: false, canView: true, canEdit: true });
  });

  it("lets a VIEWER share view but not edit", () => {
    const access = resolveAccess({
      ...doc,
      shares: [{ userId: "user-1", role: "VIEWER" }],
    });
    expect(access).toEqual({ isOwner: false, canView: true, canEdit: false });
  });

  it("denies a user with no share", () => {
    expect(resolveAccess({ ...doc, shares: [] })).toEqual({
      isOwner: false,
      canView: false,
      canEdit: false,
    });
  });

  it("ignores shares belonging to other users", () => {
    const access = resolveAccess({
      ...doc,
      shares: [{ userId: "someone-else", role: "EDITOR" }],
    });
    expect(access.canView).toBe(false);
    expect(access.canEdit).toBe(false);
  });

  it("denies when there is no signed-in user, even with shares", () => {
    const access = resolveAccess({
      userId: null,
      docOwnerId: "owner-1",
      shares: [{ userId: "user-1", role: "EDITOR" }],
    });
    expect(access).toEqual({ isOwner: false, canView: false, canEdit: false });
  });

  it("owner access wins even if a stale viewer share exists", () => {
    const access = resolveAccess({
      userId: "owner-1",
      docOwnerId: "owner-1",
      shares: [{ userId: "owner-1", role: "VIEWER" }],
    });
    expect(access).toEqual({ isOwner: true, canView: true, canEdit: true });
  });
});

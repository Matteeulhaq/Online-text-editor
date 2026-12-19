import type { ShareRole } from "./permissions";

export type AccessibleDocument = {
  id: string;
  title: string;
  updatedAt: Date;
  accessSource: "owned" | "shared";
  ownerName: string;
  myRole: ShareRole | null;
};

export type AccessibleRow = {
  id: string;
  title: string;
  updatedAt: Date;
  ownerId: string;
  owner: { name: string };
  shares: { userId: string; role: ShareRole }[];
};

// Pure: splits accessible documents into owned vs shared buckets.
// If a row somehow matches both (impossible by construction), owned wins.
export function partitionAccessible(
  rows: AccessibleRow[],
  userId: string,
): { owned: AccessibleDocument[]; shared: AccessibleDocument[] } {
  const owned: AccessibleDocument[] = [];
  const shared: AccessibleDocument[] = [];

  for (const row of rows) {
    const base = { id: row.id, title: row.title, updatedAt: row.updatedAt, ownerName: row.owner.name };
    if (row.ownerId === userId) {
      owned.push({ ...base, accessSource: "owned", myRole: null });
      continue;
    }
    const myShare = row.shares.find((s) => s.userId === userId);
    if (!myShare) continue;
    shared.push({ ...base, accessSource: "shared", myRole: myShare.role });
  }

  return { owned, shared };
}

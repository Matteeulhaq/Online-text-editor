export type ShareRole = "VIEWER" | "EDITOR";

export type ShareRef = { userId: string; role: ShareRole };

export type Access = {
  isOwner: boolean;
  canView: boolean;
  canEdit: boolean;
};

export function resolveAccess(input: {
  userId: string | null;
  docOwnerId: string;
  shares: ShareRef[];
}): Access {
  const { userId, docOwnerId, shares } = input;

  if (!userId) {
    return { isOwner: false, canView: false, canEdit: false };
  }

  if (userId === docOwnerId) {
    return { isOwner: true, canView: true, canEdit: true };
  }

  const share = shares.find((s) => s.userId === userId);
  if (!share) {
    return { isOwner: false, canView: false, canEdit: false };
  }

  return {
    isOwner: false,
    canView: true,
    canEdit: share.role === "EDITOR",
  };
}

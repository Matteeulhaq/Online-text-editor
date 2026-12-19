"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import { shareDocument, unshareDocument, ShareError } from "@/lib/shares";

export async function shareDocumentAction(
  documentId: string,
  targetUserId: string,
  role: string,
): Promise<{ error?: string }> {
  const user = await getCurrentUser();
  try {
    await shareDocument(documentId, user.id, targetUserId, role);
  } catch (e) {
    if (e instanceof ShareError) return { error: e.message };
    throw e;
  }
  revalidatePath("/");
  revalidatePath(`/documents/${documentId}`);
  return {};
}

export async function unshareDocumentAction(
  documentId: string,
  targetUserId: string,
): Promise<{ error?: string }> {
  const user = await getCurrentUser();
  try {
    await unshareDocument(documentId, user.id, targetUserId);
  } catch (e) {
    if (e instanceof ShareError) return { error: e.message };
    throw e;
  }
  revalidatePath("/");
  revalidatePath(`/documents/${documentId}`);
  return {};
}

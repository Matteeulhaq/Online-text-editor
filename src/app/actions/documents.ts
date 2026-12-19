"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import {
  createDocument,
  deleteDocument,
  renameDocument,
  updateDocumentContent,
} from "@/lib/documents";

export async function createDocumentAction(rawTitle: string) {
  const user = await getCurrentUser();
  const doc = await createDocument(user.id, rawTitle);
  revalidatePath("/");
  return { id: doc.id };
}

export async function renameDocumentAction(documentId: string, rawTitle: string) {
  const user = await getCurrentUser();
  const doc = await renameDocument(documentId, user.id, rawTitle);
  revalidatePath("/");
  revalidatePath(`/documents/${documentId}`);
  return { title: doc.title };
}

export async function deleteDocumentAction(documentId: string) {
  const user = await getCurrentUser();
  await deleteDocument(documentId, user.id);
  revalidatePath("/");
}

export async function updateDocumentContentAction(
  documentId: string,
  rawContent: string,
) {
  const user = await getCurrentUser();
  await updateDocumentContent(documentId, user.id, rawContent);
}

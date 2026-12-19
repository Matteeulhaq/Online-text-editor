export const MAX_TITLE_LENGTH = 200;

export function validateDocumentTitle(raw: string): { ok: true; title: string } | { ok: false; error: string } {
  const title = raw.trim();
  if (title.length === 0) {
    return { ok: false, error: "Title cannot be empty." };
  }
  if (title.length > MAX_TITLE_LENGTH) {
    return { ok: false, error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.` };
  }
  return { ok: true, title };
}

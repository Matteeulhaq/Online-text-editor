import "server-only";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const USER_COOKIE = "ajaia_uid";

export type CurrentUser = { id: string; name: string; email: string };

// Simulated auth: the cookie holds a seeded user id. Falls back to the first
// seeded user so the app is usable without an explicit sign-in step.
export async function getCurrentUser(): Promise<CurrentUser> {
  "use cache: private";

  const cookieStore = await cookies();
  const userId = cookieStore.get(USER_COOKIE)?.value;

  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId } })
    : null;

  if (!user) {
    const fallback = await prisma.user.findFirst({ orderBy: { email: "asc" } });
    if (!fallback) {
      throw new Error("No users found. Run `npx prisma db seed` first.");
    }
    return { id: fallback.id, name: fallback.name, email: fallback.email };
  }

  return { id: user.id, name: user.name, email: user.email };
}

export async function listUsers(): Promise<CurrentUser[]> {
  "use cache";

  return prisma.user.findMany({
    orderBy: { email: "asc" },
    select: { id: true, name: true, email: true },
  });
}

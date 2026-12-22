import "server-only";
import { decodeJwt } from "jose";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getSession, refreshTokenOf } from "@/lib/auth/session";
import { freshIdToken } from "@/lib/auth/firebase";
import type { Db } from "./firestore";

/** Null when Firebase no longer accepts the login: a changed password or a deleted account. */
export const openDb = cache(async (): Promise<Db | null> => {
  const refreshToken = await refreshTokenOf();
  const token = refreshToken && (await freshIdToken(refreshToken));
  if (!token) return null;
  // Firebase puts the project ID in every token, so there's no extra setting to get wrong.
  const { sub, aud } = decodeJwt(token);
  return { uid: sub!, projectId: aud as string, token };
});

/** For pages. A page can't clear the cookie of a dead login, so a route does it. */
export async function requireDb(): Promise<Db> {
  if (!(await getSession())) redirect("/login");
  return (await openDb()) ?? redirect("/dashboard/logged-out");
}

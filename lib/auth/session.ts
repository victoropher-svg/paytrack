import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import { AuthError, type FirebaseUser } from "./firebase";

const COOKIE = "paytrack-session";
const LIFETIME_SECONDS = 60 * 60 * 24 * 7;

function signingKey() {
  const secret = process.env.SESSION_SECRET ?? "";
  return secret.length >= 32 ? new TextEncoder().encode(secret) : null;
}

/** Call before creating an account, so a missing secret can't leave one behind that can't log in. */
export function assertSessionsWork() {
  if (signingKey()) return;
  console.error("SESSION_SECRET must be set to at least 32 characters.");
  throw new AuthError("Accounts aren't switched on for this site yet.");
}

export async function startSession({ uid, name, email }: FirebaseUser) {
  const key = signingKey();
  if (!key) return assertSessionsWork();
  const token = await new SignJWT({ name, email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(uid)
    .setIssuedAt()
    .setExpirationTime(`${LIFETIME_SECONDS}s`)
    .sign(key);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: LIFETIME_SECONDS,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The logged-in user, or null. Every page that shows private data must ask this itself. */
export const getSession = cache(async (): Promise<FirebaseUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  const key = signingKey();
  if (!token || !key) return null;
  try {
    const { payload } = await jwtVerify<{ name: string; email: string }>(token, key, { algorithms: ["HS256"] });
    return payload.sub ? { uid: payload.sub, name: payload.name, email: payload.email } : null;
  } catch {
    return null; // Expired or tampered with.
  }
});

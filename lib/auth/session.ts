import "server-only";
import { createHash } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import { AuthError, forgetIdToken, type FirebaseUser, type Login } from "./firebase";

const COOKIE = "paytrack-session";
const LIFETIME_SECONDS = 60 * 60 * 24 * 7;

/** The cookie is encrypted, not just signed, because it carries the Firebase refresh token. */
function cookieKey() {
  const secret = process.env.SESSION_SECRET ?? "";
  return secret.length >= 32 ? createHash("sha256").update(secret).digest() : null;
}

/** Call before creating an account, so a missing secret can't leave one behind that can't log in. */
export function assertSessionsWork() {
  if (cookieKey()) return;
  console.error("SESSION_SECRET must be set to at least 32 characters.");
  throw new AuthError("Accounts aren't switched on for this site yet.");
}

export async function startSession({ uid, name, email, refreshToken }: Omit<Login, "idToken">) {
  const key = cookieKey();
  if (!key) return assertSessionsWork();
  const token = await new EncryptJWT({ name, email, refreshToken })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setSubject(uid)
    .setIssuedAt()
    .setExpirationTime(`${LIFETIME_SECONDS}s`)
    .encrypt(key);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: LIFETIME_SECONDS,
  });
}

export async function endSession() {
  const refreshToken = await refreshTokenOf();
  if (refreshToken) forgetIdToken(refreshToken);
  (await cookies()).delete(COOKIE);
}

const readCookie = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  const key = cookieKey();
  if (!token || !key) return null;
  try {
    const { payload } = await jwtDecrypt<{ name: string; email: string; refreshToken: string }>(token, key);
    return payload.sub && payload.refreshToken ? payload : null;
  } catch {
    return null; // Expired, tampered with, or from before the cookie was encrypted.
  }
});

/** The logged-in user, or null. Every page that shows private data must ask this itself. */
export async function getSession(): Promise<FirebaseUser | null> {
  const payload = await readCookie();
  return payload && { uid: payload.sub!, name: payload.name, email: payload.email };
}

/** Separate from the user, so it can't be passed to the browser by accident. */
export const refreshTokenOf = async () => (await readCookie())?.refreshToken ?? null;

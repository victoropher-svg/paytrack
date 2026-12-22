import "server-only";
import { decodeJwt } from "jose";

/**
 * Firebase Authentication over its REST API, called only from the server.
 * The browser never downloads the Firebase SDK, and there is no service
 * account to keep: these calls need nothing but the project's web API key.
 */
export type FirebaseUser = { uid: string; email: string; name: string };

/** A user who has just proved who they are. The tokens stay on the server. */
export type Login = FirebaseUser & { idToken: string; refreshToken: string };

export class AuthError extends Error {}

const emulator = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const ORIGIN = emulator ? `http://${emulator}/` : "https://";
const BASE_URL = `${ORIGIN}identitytoolkit.googleapis.com/v1/accounts`;

const messages: Record<string, string> = {
  EMAIL_EXISTS: "There's already an account with this email. Log in instead.",
  INVALID_LOGIN_CREDENTIALS: "That email and password don't match an account.",
  EMAIL_NOT_FOUND: "That email and password don't match an account.",
  INVALID_PASSWORD: "That email and password don't match an account.",
  USER_DISABLED: "This account has been turned off.",
  WEAK_PASSWORD: "Choose a longer password.",
  PASSWORD_DOES_NOT_MEET_REQUIREMENTS: "Choose a stronger password.",
  INVALID_EMAIL: "That email address doesn't look right.",
  TOO_MANY_ATTEMPTS_TRY_LATER: "Too many attempts. Wait a few minutes, then try again.",
};
const FALLBACK_MESSAGE = "We couldn't reach the sign-in service. Try again in a moment.";

type AccountResponse = { localId: string; email: string; idToken: string; refreshToken: string };

async function call<T>(method: string, body: object): Promise<T> {
  const apiKey = process.env.FIREBASE_API_KEY;
  if (!apiKey) {
    console.error("FIREBASE_API_KEY is not set, so nobody can log in.");
    throw new AuthError("Accounts aren't switched on for this site yet.");
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}:${method}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new AuthError(FALLBACK_MESSAGE);
  }
  if (response.ok) return response.json();

  const failure = await response.json().catch(() => null);
  // Codes can carry detail after a colon: "WEAK_PASSWORD : Password should be…"
  const code = String(failure?.error?.message ?? response.status).split(/[\s:]/)[0];
  // A code we don't know is a setup problem, so it belongs in the logs.
  if (!messages[code]) console.error(`Firebase Auth refused ${method}: ${code}`);
  throw new AuthError(messages[code] ?? FALLBACK_MESSAGE, { cause: code });
}

/** The token came straight from Google over HTTPS, so its claims can be read without checking the signature. */
function toLogin({ localId, email, idToken, refreshToken }: AccountResponse): Login {
  const { name } = decodeJwt<{ name?: string }>(idToken);
  return { uid: localId, email, name: name || email.split("@")[0], idToken, refreshToken };
}

export async function createAccount(name: string, email: string, password: string) {
  const account = await call<AccountResponse>("signUp", {
    email,
    password,
    displayName: name,
    returnSecureToken: true,
  });
  return toLogin(account);
}

export async function checkPassword(email: string, password: string) {
  return toLogin(await call<AccountResponse>("signInWithPassword", { email, password, returnSecureToken: true }));
}

export const renameAccount = (idToken: string, name: string) => call("update", { idToken, displayName: name });

/** Ends every login made with the old password, and returns a new one. */
export async function replacePassword(idToken: string, password: string) {
  return toLogin(await call<AccountResponse>("update", { idToken, password, returnSecureToken: true }));
}

export async function sendPasswordReset(email: string) {
  try {
    await call("sendOobCode", { requestType: "PASSWORD_RESET", email });
  } catch (error) {
    // Saying "no such account" would let anyone test which emails are registered.
    if (error instanceof AuthError && error.cause === "EMAIL_NOT_FOUND") return;
    throw error;
  }
}

export const deleteAccount = (idToken: string) => call("delete", { idToken });

/** ID tokens last an hour. Keeping them here saves a round trip on most requests. */
const idTokens = new Map<string, { token: string; expires: number }>();
const MAX_CACHED = 500;

export const forgetIdToken = (refreshToken: string) => void idTokens.delete(refreshToken);

/** A working ID token for this login, or null if Firebase has ended it. */
export async function freshIdToken(refreshToken: string): Promise<string | null> {
  const cached = idTokens.get(refreshToken);
  if (cached && cached.expires > Date.now()) return cached.token;

  const response = await fetch(
    `${ORIGIN}securetoken.googleapis.com/v1/token?key=${encodeURIComponent(process.env.FIREBASE_API_KEY ?? "")}`,
    {
      method: "POST",
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  );
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    idTokens.delete(refreshToken);
    const code = String(result?.error?.message ?? response.status).split(/[\s:]/)[0];
    if (/^(TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN)$/.test(code)) return null;
    throw new Error(`Firebase wouldn't refresh a login: ${code}`);
  }

  if (idTokens.size >= MAX_CACHED) idTokens.delete(idTokens.keys().next().value!);
  // Five minutes early, so a token never runs out halfway through a request.
  idTokens.set(refreshToken, {
    token: result.id_token,
    expires: Date.now() + (Number(result.expires_in) - 300) * 1000,
  });
  return result.id_token;
}

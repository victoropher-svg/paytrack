"use server";

import { redirect } from "next/navigation";
import { AuthError, checkPassword, createAccount, sendPasswordReset } from "./firebase";
import { assertSessionsWork, endSession, startSession } from "./session";
import { readEmail, readLogin, readSignup, type FieldErrors } from "./validate";

export type AuthState = {
  /** A problem with the whole form, such as a wrong password. */
  message?: string;
  errors?: FieldErrors;
  /** Sent back so a failed attempt doesn't empty the form. Never the password. */
  values?: { name?: string; email?: string };
  isSent?: boolean;
};

const messageFor = (error: unknown) => {
  if (error instanceof AuthError) return error.message;
  throw error;
};

export async function logIn(_previous: AuthState, form: FormData): Promise<AuthState> {
  const { email, password, errors } = readLogin(form);
  if (Object.keys(errors).length) return { errors, values: { email } };
  try {
    assertSessionsWork();
    await startSession(await checkPassword(email, password));
  } catch (error) {
    return { message: messageFor(error), values: { email } };
  }
  redirect("/dashboard");
}

export async function signUp(_previous: AuthState, form: FormData): Promise<AuthState> {
  const { name, email, password, errors } = readSignup(form);
  if (Object.keys(errors).length) return { errors, values: { name, email } };
  try {
    assertSessionsWork();
    await startSession(await createAccount(name, email, password));
  } catch (error) {
    return { message: messageFor(error), values: { name, email } };
  }
  redirect("/dashboard");
}

export async function requestPasswordReset(_previous: AuthState, form: FormData): Promise<AuthState> {
  const { email, error } = readEmail(form);
  if (error) return { errors: { email: error }, values: { email } };
  try {
    await sendPasswordReset(email);
  } catch (error) {
    return { message: messageFor(error), values: { email } };
  }
  return { isSent: true, values: { email } };
}

export async function logOut() {
  await endSession();
  redirect("/login");
}

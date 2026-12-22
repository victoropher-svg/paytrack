"use server";

import { revalidatePath } from "next/cache";
import { InvalidForm, readForm, type FormState } from "@/lib/money/form";
import { submit } from "@/lib/money/submit";
import { AuthError, checkPassword, forgetIdToken, renameAccount, replacePassword } from "./firebase";
import { getSession, refreshTokenOf, startSession } from "./session";
import { MIN_PASSWORD_LENGTH } from "./validate";

export async function saveName(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const read = readForm(form);
    const name = read.text("name", "Enter your name.");
    read.check();
    await renameAccount(db.token, name);
    // The same login, with the new name in its cookie.
    await startSession({ ...(await getSession())!, name, refreshToken: (await refreshTokenOf())! });
    revalidatePath("/dashboard", "layout");
    return { saved: "Name saved." };
  });
}

export async function changePassword(_previous: FormState, form: FormData) {
  return submit(form, async () => {
    const errors: Record<string, string> = {};
    // Read as typed: a password may start or end with a space.
    const current = String(form.get("currentPassword") ?? "");
    const next = String(form.get("newPassword") ?? "");
    if (!current) errors.currentPassword = "Enter your current password.";
    if (next.length < MIN_PASSWORD_LENGTH) errors.newPassword = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    else if (next === current) errors.newPassword = "Choose a password you aren't using now.";
    if (Object.keys(errors).length) throw new InvalidForm(errors);

    const { email } = (await getSession())!;
    const { idToken } = await checkPassword(email, current).catch((error) => {
      if (error instanceof AuthError && /^INVALID_(LOGIN_CREDENTIALS|PASSWORD)$/.test(String(error.cause))) {
        throw new InvalidForm({ currentPassword: "That isn't your current password." });
      }
      throw error;
    });

    const oldRefreshToken = await refreshTokenOf();
    await startSession(await replacePassword(idToken, next));
    if (oldRefreshToken) forgetIdToken(oldRefreshToken);
    return { saved: "Password changed." };
  });
}

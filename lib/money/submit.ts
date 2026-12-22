import "server-only";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { AuthError } from "@/lib/auth/firebase";
import { endSession, getSession } from "@/lib/auth/session";
import { DbError, type Db } from "@/lib/db/firestore";
import { openDb } from "@/lib/db/open";
import { formValues, InvalidForm, type FormState } from "./form";

/** Starts with the time, so IDs sort in the order they were made. */
export const newId = () => Date.now().toString(36) + randomBytes(5).toString("hex");

const CHANGED = "Something changed while you were saving. Reload the page and try again.";

/** Every action goes through here: it finds out who is asking, and turns failures into form messages. */
export async function submit(form: FormData, run: (db: Db) => Promise<FormState | void>): Promise<FormState> {
  try {
    if (!(await getSession())) redirect("/login");
    const db = await openDb();
    if (!db) {
      await endSession();
      redirect("/login");
    }
    return (await run(db)) ?? {};
  } catch (error) {
    const values = formValues(form);
    // No password is ever sent back to the page.
    for (const name of Object.keys(values)) if (/password/i.test(name)) delete values[name];
    if (error instanceof InvalidForm) return { errors: error.errors, values };
    if (error instanceof AuthError) return { message: error.message, values };
    if (error instanceof DbError) {
      const isStale = ["NOT_FOUND", "FAILED_PRECONDITION", "ABORTED", "ALREADY_EXISTS"].includes(error.code);
      return { message: isStale ? CHANGED : error.message, values };
    }
    throw error; // Includes redirects, which Next.js handles.
  }
}

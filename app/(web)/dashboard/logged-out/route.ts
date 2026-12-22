import { redirect } from "next/navigation";
import { forgetIdToken } from "@/lib/auth/firebase";
import { endSession, refreshTokenOf } from "@/lib/auth/session";
import { openDb } from "@/lib/db/open";

/** Where pages send a login that Firebase has ended. It checks again, so a link here can't log anyone out. */
export async function GET() {
  // Pages and routes each keep their own token cache. Trusting an old one here could bounce between the two forever.
  const refreshToken = await refreshTokenOf();
  if (refreshToken) forgetIdToken(refreshToken);

  if (await openDb()) redirect("/dashboard");
  await endSession();
  redirect("/login");
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/dashboard/nav";
import { Sidebar } from "@/components/dashboard/sidebar";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | PayTrack" },
  robots: { index: false },
};

/** Draws the frame. Each page still checks the login itself, because a layout doesn't run again on every visit. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  return (
    <div className="min-h-dvh bg-app min-[1001px]:grid min-[1001px]:grid-cols-[264px_minmax(0,1fr)]">
      <Sidebar user={user} />
      <main
        id="main"
        className="app-enter mx-auto grid w-full max-w-[1320px] grid-cols-[minmax(0,1fr)] content-start gap-4 p-4 pb-32 min-[1001px]:p-7 min-[1001px]:pb-12"
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Activity } from "@/components/dashboard/activity";
import { CashFlow } from "@/components/dashboard/cash-flow";
import { Budgets, Greeting, MonthStats, SafeToSpend, Upcoming } from "@/components/dashboard/overview";
import { Sidebar } from "@/components/dashboard/sidebar";
import { getSession } from "@/lib/auth/session";
import { greetingAt } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  return (
    <div className="min-h-dvh bg-app min-[1001px]:grid min-[1001px]:grid-cols-[264px_minmax(0,1fr)]">
      <Sidebar user={user} />
      <main id="main" className="mx-auto grid w-full max-w-[1320px] content-start gap-4 p-4 pb-12 min-[1001px]:p-7">
        <div className="grid gap-4 min-[1201px]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <Greeting greeting={greetingAt(new Date())} name={user.name.split(" ")[0]} />
          <SafeToSpend />
        </div>
        <MonthStats />
        <div className="grid gap-4 min-[1201px]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <CashFlow />
          <Upcoming />
          <Activity />
          <Budgets />
        </div>
        <p className="mt-4 text-sm text-mute">PayTrack is a concept project. Every figure on this page is a sample.</p>
      </main>
    </div>
  );
}

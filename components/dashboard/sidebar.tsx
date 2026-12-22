import Link from "next/link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { TransitionLink } from "@/components/transitions/transition-link";
import { SettingsIcon } from "@/components/ui/icons";
import { Mark } from "@/components/ui/logo";
import type { FirebaseUser } from "@/lib/auth/firebase";
import { Avatar } from "./avatar";
import { LogOutButton } from "./log-out-button";
import { SideNav } from "./nav";

/** A side rail on wide screens, a plain top bar on small ones. */
export function Sidebar({ user }: { user: FirebaseUser }) {
  return (
    <aside className="flex items-center justify-between gap-3 border-line px-4 pt-4 min-[1001px]:sticky min-[1001px]:top-0 min-[1001px]:h-dvh min-[1001px]:flex-col min-[1001px]:items-stretch min-[1001px]:justify-start min-[1001px]:gap-7 min-[1001px]:border-r min-[1001px]:bg-card min-[1001px]:py-6">
      <TransitionLink href="/" className="flex items-center gap-2.5 min-[1001px]:px-2">
        <Mark size={32} ring="#3d6bff" coin="var(--ink)" />
        <span className="text-[22px] font-bold tracking-[-0.04em] max-[339px]:sr-only">paytrack</span>
      </TransitionLink>

      <SideNav />

      <div className="flex items-center gap-2.5 min-[1001px]:mt-auto min-[1001px]:flex-wrap">
        <Link
          href="/dashboard/profile"
          className="group hidden min-w-0 flex-1 items-center gap-2.5 rounded-2xl min-[1001px]:flex"
        >
          <Avatar name={user.name} className="size-10 text-sm" />
          <span className="min-w-0 flex-1 leading-[1.3]">
            <span className="block truncate text-sm font-semibold group-hover:underline">{user.name}</span>
            <span className="block truncate text-xs text-mute">{user.email}</span>
          </span>
        </Link>
        <div className="flex gap-2 min-[1001px]:w-full">
          {/* On a phone there's only room for one of these. Profile has the theme as well. */}
          <ThemeToggle className="flex-none border-line bg-card max-[1000px]:hidden" />
          <Link href="/dashboard/profile" aria-label="Profile" className="press rounded-full min-[1001px]:hidden">
            <Avatar name={user.name} className="size-11 text-sm" />
          </Link>
          <Link
            href="/dashboard/settings"
            aria-label="Settings"
            className="press grid size-11 flex-none place-items-center rounded-full border border-line bg-card min-[1001px]:hidden"
          >
            <SettingsIcon size={18} />
          </Link>
          <LogOutButton />
        </div>
      </div>
    </aside>
  );
}

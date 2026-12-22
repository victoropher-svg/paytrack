import { ThemeToggle } from "@/components/layout/theme-toggle";
import { TransitionLink } from "@/components/transitions/transition-link";
import { CalendarIcon, ChartIcon, GridIcon, ListIcon, LogOutIcon, TargetIcon } from "@/components/ui/icons";
import { Mark } from "@/components/ui/logo";
import { logOut } from "@/lib/auth/actions";
import type { FirebaseUser } from "@/lib/auth/firebase";

const links = [
  { label: "Overview", href: "#main", Icon: GridIcon },
  { label: "Cash flow", href: "#cash-flow", Icon: ChartIcon },
  { label: "Coming up", href: "#coming-up", Icon: CalendarIcon },
  { label: "Activity", href: "#activity", Icon: ListIcon },
  { label: "Budgets", href: "#budgets", Icon: TargetIcon },
];

/** A side rail on wide screens, a plain top bar on small ones. */
export function Sidebar({ user }: { user: FirebaseUser }) {
  const initials = user.name
    .split(" ")
    .map((word) => [...word][0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="flex items-center justify-between gap-3 border-line px-4 pt-4 min-[1001px]:sticky min-[1001px]:top-0 min-[1001px]:h-dvh min-[1001px]:flex-col min-[1001px]:items-stretch min-[1001px]:justify-start min-[1001px]:gap-7 min-[1001px]:border-r min-[1001px]:bg-card min-[1001px]:py-6">
      <TransitionLink href="/" className="flex items-center gap-2.5 min-[1001px]:px-2">
        <Mark size={32} ring="#3d6bff" coin="var(--ink)" />
        <span className="text-[22px] font-bold tracking-[-0.04em]">paytrack</span>
      </TransitionLink>

      <nav aria-label="Dashboard" className="hidden min-[1001px]:block">
        <ul className="grid gap-0.5">
          {links.map(({ label, href, Icon }) => (
            <li key={href}>
              <a
                href={href}
                className="flex h-11.5 items-center gap-3 rounded-[14px] px-3.5 text-[15px] text-ink-2 transition-colors hover:bg-ink/6 hover:text-ink"
              >
                <Icon size={19} />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-2.5 min-[1001px]:mt-auto min-[1001px]:flex-wrap">
        <span
          aria-hidden="true"
          className="brand-fill hidden size-10 flex-none place-items-center rounded-full text-sm font-bold text-white min-[1001px]:grid"
        >
          {initials}
        </span>
        <span className="hidden min-w-0 flex-1 leading-[1.3] min-[1001px]:block">
          <span className="block truncate text-sm font-semibold">{user.name}</span>
          <span className="block truncate text-xs text-mute">{user.email}</span>
        </span>
        <div className="flex gap-2 min-[1001px]:w-full">
          <ThemeToggle className="flex-none border-line bg-card" />
          <form action={logOut} className="flex-1">
            <button
              type="submit"
              className="press flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold"
            >
              <LogOutIcon size={16} />
              Log out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}

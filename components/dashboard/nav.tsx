"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CardIcon, FlagIcon, GridIcon, PlusIcon, SettingsIcon, TargetIcon, UserIcon } from "@/components/ui/icons";

const home = { label: "Overview", href: "/dashboard", Icon: GridIcon };
const accounts = { label: "Accounts", href: "/dashboard/accounts", Icon: CardIcon };
const plan = { label: "Plan", href: "/dashboard/plan", Icon: TargetIcon };
const goals = { label: "Goals", href: "/dashboard/goals", Icon: FlagIcon };
const settings = { label: "Settings", href: "/dashboard/settings", Icon: SettingsIcon };
const profile = { label: "Profile", href: "/dashboard/profile", Icon: UserIcon };

const useCurrent = () => {
  const pathname = usePathname();
  return (href: string) => (pathname === href ? "page" : undefined);
};

export function SideNav() {
  const current = useCurrent();
  return (
    <nav aria-label="Dashboard" className="hidden min-[1001px]:block">
      <Link
        href="/dashboard/add"
        className="press brand-fill mb-4 flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-bold text-white"
      >
        <PlusIcon size={18} />
        Add transaction
      </Link>
      <ul className="grid gap-0.5">
        {[home, accounts, plan, goals, profile, settings].map(({ label, href, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={current(href)}
              className="flex h-11.5 items-center gap-3 rounded-[14px] px-3.5 text-[15px] text-ink-2 transition-colors hover:bg-ink/6 hover:text-ink aria-[current=page]:bg-ink/6 aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              <Icon size={19} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The floating bar from the mobile artboards. */
export function BottomNav() {
  const current = useCurrent();
  const link = ({ label, href, Icon }: typeof home) => (
    <Link
      key={href}
      href={href}
      aria-current={current(href)}
      className="grid min-w-0 flex-1 justify-items-center gap-0.5 py-1 text-[11px] max-[299px]:text-[10px] short:[&_svg]:size-5 font-medium text-mute aria-[current=page]:font-semibold aria-[current=page]:text-ink"
    >
      <Icon size={22} />
      {label}
    </Link>
  );
  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] short:bottom-1.5 short:h-13 z-20 mx-auto flex h-[70px] max-w-[460px] items-center justify-around rounded-full border border-line bg-card px-1.5 shadow-[0_16px_40px_-16px_rgb(10_24_80/0.5)] min-[1001px]:hidden"
    >
      {[home, accounts].map(link)}
      <Link
        href="/dashboard/add"
        aria-label="Add transaction"
        className="press brand-fill -mt-8 grid size-[58px] flex-none max-[299px]:size-12 place-items-center short:mt-0 short:size-11 short:shadow-none rounded-full text-white shadow-[0_0_0_6px_var(--app)]"
      >
        <PlusIcon size={26} />
      </Link>
      {[plan, goals].map(link)}
    </nav>
  );
}

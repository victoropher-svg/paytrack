import type { ReactNode } from "react";

export function Panel({
  id,
  title,
  aside,
  className = "",
  children,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`min-w-0 rounded-[30px] border border-line bg-card p-5 min-[601px]:p-[26px] ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="text-xl font-bold tracking-[-0.02em]">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="pt-2 pb-2">
      <h1 className="display text-[clamp(34px,4.4vw,52px)]">{title}</h1>
      {children && <p className="mt-3 max-w-[620px] text-[17px] leading-[1.5] text-ink-2">{children}</p>}
    </header>
  );
}

/** A row that opens to show its form. Native, so it works without JavaScript. */
export function Disclosure({
  summary,
  children,
  isOpen,
  className = "",
}: {
  summary: ReactNode;
  children: ReactNode;
  isOpen?: boolean;
  className?: string;
}) {
  return (
    <details open={isOpen} className={`group ${className}`}>
      <summary className="flex min-h-14 list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">{summary}</span>
        <span
          aria-hidden="true"
          className="grid size-8 flex-none place-items-center rounded-full bg-ink/6 text-lg transition-transform group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="grid gap-4 pt-2 pb-5">{children}</div>
    </details>
  );
}

export function Meter({ used, color = "text-royal" }: { used: number; color?: string }) {
  return (
    <span aria-hidden="true" className={`block h-2.5 overflow-hidden rounded-full bg-ink/7 ${color}`}>
      <span
        className="block h-full rounded-full bg-current"
        style={{ width: `${Math.min(1, Math.max(0, used)) * 100}%` }}
      />
    </span>
  );
}

/** A row of pills where exactly one is on. */
export const pillGroupClass = "flex rounded-full bg-ink/6 p-1";
export const pillClass =
  "flex h-9 items-center rounded-full px-4 text-[13px] font-semibold text-ink-2 transition-colors aria-pressed:bg-ink aria-pressed:text-app aria-[current=true]:bg-ink aria-[current=true]:text-app";

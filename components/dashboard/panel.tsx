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

/** A row of pill buttons where exactly one is on. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-ink/6 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="h-9 rounded-full px-4 text-[13px] font-semibold text-ink-2 transition-colors aria-pressed:bg-ink aria-pressed:text-app"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

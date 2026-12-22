const goals = [
  {
    name: "Rent",
    saved: "₦420,000",
    target: "₦1,200,000",
    used: 35,
    note: "Save ₦86,667 a month to get there by 1 Sep",
  },
  { name: "Laptop", saved: "₦500,000", target: "₦800,000", used: 62, note: "₦300,000 to go" },
];

export function GoalsVisual() {
  return (
    <ul className="flex flex-col gap-2.5">
      {goals.map(({ name, saved, target, used, note }) => (
        <li key={name} className="rounded-3xl border border-line bg-card p-5.5">
          <p className="font-bold">{name}</p>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className="text-[28px] leading-none font-bold tracking-[-0.045em]">{saved}</span>
            <span className="text-sm text-mute">of {target}</span>
          </p>
          <div aria-hidden="true" className="mt-3.5 h-2.5 overflow-hidden rounded-full bg-chip">
            <span
              className="fill-in block h-full rounded-full bg-linear-to-r from-[#1631b8] to-[#4a7bff]"
              style={{ width: `${used}%` }}
            />
          </div>
          <p className="mt-2.5 text-sm text-ink-2">{note}</p>
        </li>
      ))}
    </ul>
  );
}

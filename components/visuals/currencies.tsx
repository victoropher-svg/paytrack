const accounts = [
  {
    code: "NGN",
    name: "GTBank",
    balance: "₦210,000",
    note: "Spending account",
    last: "Last: Shoprite −₦4,500",
    rate: "Base",
    color: "#0a0f1f",
    line: "var(--ink)",
    points: "0,30 30,26 60,34 90,22 120,28 150,16 200,20",
  },
  {
    code: "USD",
    name: "Dollar account",
    balance: "$1,240.00",
    note: "≈ ₦1,800,480 today",
    last: "Last: Acme Studio +$600",
    rate: "@ ₦1,452",
    color: "#2f54eb",
    line: "#4a7bff",
    points: "0,40 30,36 60,38 90,26 120,24 150,12 200,8",
  },
  {
    code: "GBP",
    name: "Payoneer",
    balance: "£180.00",
    note: "≈ ₦348,300 today",
    last: "Last: Brightwave +£180",
    rate: "@ ₦1,935",
    color: "#7c3aed",
    line: "#8b5cf6",
    points: "0,34 30,30 60,22 90,28 120,18 150,22 200,14",
  },
];

export function CurrenciesVisual() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3">
      {accounts.map((account) => (
        <li
          key={account.code}
          className="flex min-h-[250px] flex-col justify-between gap-4.5 rounded-3xl border border-line bg-card p-5.5"
        >
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span
              className="rounded-[7px] px-[7px] py-[3px] text-[11px] text-white"
              style={{ background: account.color }}
            >
              {account.code}
            </span>
            {account.name}
          </p>
          <div>
            <p className="text-[clamp(28px,2.4vw,36px)] leading-none font-bold tracking-[-0.045em] tabular-nums">
              {account.balance}
            </p>
            <p className="mt-2 text-sm text-mute tabular-nums">{account.note}</p>
          </div>
          <svg viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true" className="fill-in block h-12 w-full">
            <polyline
              points={account.points}
              fill="none"
              stroke={account.line}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <p className="flex flex-wrap justify-between gap-x-2 gap-y-1 border-t border-line pt-3 text-[13px] whitespace-nowrap text-ink-2">
            <span>{account.last}</span>
            <span className="text-mute">{account.rate}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

const invoices = [
  { client: "Acme Studio", status: "Paid", dot: "#16a34a", amount: "$600.00" },
  { client: "Kolade & Co", status: "12 days late", dot: "#dc2626", amount: "₦350,000" },
  { client: "Brightwave Ltd", status: "Sent", dot: "#a1a1aa", amount: "£450.00" },
];

export function InvoicesVisual() {
  return (
    <div className="flex flex-col gap-2.5">
      <ul className="rounded-[22px] border border-line bg-card px-5 py-1.5 text-[15px] max-[339px]:px-3.5">
        {invoices.map(({ client, status, dot, amount }) => (
          <li key={client} className="flex items-center gap-3 border-b border-line py-3.5 last:border-0">
            <span className="min-w-0 flex-1 font-semibold">{client}</span>
            <span className="flex items-center gap-1.5 text-[13px] whitespace-nowrap text-mute">
              <span className="size-2 rounded-full" style={{ background: dot }} />
              {status}
            </span>
            <span className="w-20 text-right font-semibold tabular-nums min-[601px]:w-24">{amount}</span>
          </li>
        ))}
      </ul>
      <p className="flex items-center gap-3 self-end rounded-[18px] bg-[#0a0f1f] px-4.5 py-3.5 text-sm text-white">
        <span aria-hidden="true" className="brand-fill grid size-8 place-items-center rounded-[10px]">
          ✓
        </span>
        Reminder sent to Kolade &amp; Co
      </p>
    </div>
  );
}

const transactions = [
  { bank: "GTB", color: "#c2410c", title: "POS · Shoprite Lekki", meta: "GTBank · Today, 9:42", amount: "−₦4,500" },
  { bank: "OPY", color: "#047857", title: "Transfer from Ada N.", meta: "Opay · Today, 8:15", amount: "+₦120,000" },
  { bank: "KDA", color: "#40196d", title: "DStv subscription", meta: "Kuda · Yesterday", amount: "−₦15,000" },
  {
    bank: "USD",
    color: "#2f54eb",
    title: "Acme Studio, invoice #014",
    meta: "Dollar account · 2 Dec",
    amount: "+$600.00",
  },
];

export function AccountsVisual() {
  return (
    <div className="floating rounded-[26px] px-6 pt-5.5 pb-2.5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[17px] font-bold tracking-[-0.02em]">All accounts</p>
        <p className="flex items-center gap-1.5 text-[13px] text-mute">
          <span className="size-2 rounded-full bg-[#16a34a] shadow-[0_0_0_4px_rgb(22_163_74/0.15)]" />
          Synced 2 min ago
        </p>
      </div>
      <ul className="mt-3.5 text-[15px]">
        {transactions.map(({ bank, color, title, meta, amount }) => (
          <li key={title} className="flex items-center gap-3 border-t border-line py-[13px]">
            <span
              aria-hidden="true"
              className="grid size-[38px] flex-none place-items-center rounded-xl text-[11px] font-bold text-white"
              style={{ background: color }}
            >
              {bank}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{title}</span>
              <span className="block text-[13px] text-mute">{meta}</span>
            </span>
            <span className={`font-bold whitespace-nowrap tabular-nums ${amount.startsWith("+") ? "text-up" : ""}`}>
              {amount}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

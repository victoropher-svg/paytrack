/** The total is the three balances in the currencies card, in naira. */
const transactions = [
  { code: "NGN", color: "#0a0f1f", title: "Shoprite", meta: "GTBank · Today", amount: "−₦4,500" },
  { code: "NGN", color: "#0a0f1f", title: "From Ada N.", meta: "GTBank · Yesterday", amount: "+₦120,000" },
  { code: "GBP", color: "#7c3aed", title: "Brightwave Ltd", meta: "Payoneer · 4 Dec", amount: "+£180.00" },
  { code: "USD", color: "#2f54eb", title: "Acme Studio", meta: "Dollar account · 2 Dec", amount: "+$600.00" },
];

export function AccountsVisual() {
  return (
    <div className="floating rounded-[26px] px-6 pt-5.5 pb-2.5">
      <p className="text-sm text-mute">In 3 accounts</p>
      <p className="mt-1 text-[clamp(28px,3vw,38px)] leading-none font-bold tracking-[-0.045em] tabular-nums">
        ₦2,358,780
      </p>
      <ul className="mt-5 text-[15px]">
        {transactions.map(({ code, color, title, meta, amount }) => (
          <li key={title} className="flex items-center gap-3 border-t border-line py-[13px]">
            <span
              aria-hidden="true"
              className="grid size-[38px] flex-none max-[339px]:hidden place-items-center rounded-xl text-[11px] font-bold text-white"
              style={{ background: color }}
            >
              {code}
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

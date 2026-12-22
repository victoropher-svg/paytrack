/** In thousands of naira. */
const months = [
  { name: "Jul", income: 780, spending: 610 },
  { name: "Aug", income: 1100, spending: 640 },
  { name: "Sep", income: 420, spending: 590 },
  { name: "Oct", income: 1050, spending: 700 },
  { name: "Nov", income: 380, spending: 560 },
  { name: "Dec", income: 1190, spending: 720 },
];
const TOP = 1200;
const height = (amount: number) => ({ height: `${(amount / TOP) * 100}%` });

export function CashFlowVisual() {
  return (
    <div className="rounded-[22px] bg-white p-5 text-[#0a0f1f]">
      <ul className="flex gap-4 text-[13px] text-[#5b6275]">
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-[#0a0f1f]" /> Income
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-[#8fa6f5]" /> Spending
        </li>
      </ul>
      <div
        role="img"
        aria-label="Sample chart, July to December. In September and November, spending is higher than income."
        className="mt-4 flex gap-1.5"
      >
        {months.map(({ name, income, spending }) => (
          <div key={name} className="flex-1 text-center text-xs text-[#5b6275]">
            <div className="flex h-[150px] items-end justify-center gap-[3px] border-b border-[#0a0f1f]/10">
              <span className="grow-up w-[34%] max-w-4 rounded-t-md bg-[#0a0f1f]" style={height(income)} />
              <span className="grow-up w-[34%] max-w-4 rounded-t-md bg-[#8fa6f5]" style={height(spending)} />
            </div>
            <span className="mt-2 block">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

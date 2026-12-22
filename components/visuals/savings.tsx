export function SavingsVisual() {
  return (
    <div className="rounded-3xl border border-line bg-card p-5.5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-bold">Rent · due September</p>
        <p className="text-sm whitespace-nowrap text-mute tabular-nums">₦420k of ₦1.2m</p>
      </div>
      <div aria-hidden="true" className="mt-3 h-2.5 overflow-hidden rounded-full bg-chip">
        <span className="fill-in block h-full w-[35%] rounded-full bg-linear-to-r from-[#1631b8] to-[#4a7bff]" />
      </div>
      <p className="eyebrow mt-4 text-[11px] text-mute">Plans that fit ₦100k a month</p>
      <ul className="mt-2.5 flex flex-col gap-2 text-[15px]">
        <li className="flex items-center gap-3 rounded-2xl border-[1.5px] border-royal bg-royal/6 px-3.5 py-3">
          <span className="flex-1">
            <span className="block font-semibold">Fixed savings, 9 months</span>
            <span className="block text-[13px] text-mute">Locked until August · bank-held</span>
          </span>
          <span className="rounded-full bg-royal px-2.5 py-1 text-xs font-bold whitespace-nowrap text-white">
            Best fit
          </span>
        </li>
        <li className="rounded-2xl border border-line px-3.5 py-3">
          <span className="block font-semibold">Target savings, flexible</span>
          <span className="block text-[13px] text-mute">Withdraw any time · lower interest</span>
        </li>
      </ul>
    </div>
  );
}

const WEEKS = 4;
const CURRENT_WEEK = 3;

export function RemindersVisual() {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="flex items-center gap-3 rounded-[18px] border border-white/20 bg-white/14 px-4 py-3.5 text-sm leading-[1.35]">
        <span
          aria-hidden="true"
          className="grid size-[34px] flex-none place-items-center rounded-[10px] bg-white font-bold text-navy"
        >
          ₦
        </span>
        <span>
          <b>Payday!</b> Move ₦100,000 to your rent plan?
        </span>
      </p>
      <div className="rounded-[18px] bg-white p-4 text-[#0a0f1f]">
        <p className="flex justify-between gap-3 text-sm">
          <b>December challenge</b>
          <span className="text-[#5b6275]">
            Week {CURRENT_WEEK} of {WEEKS}
          </span>
        </p>
        <div aria-hidden="true" className="mt-2.5 flex gap-[5px]">
          {Array.from({ length: WEEKS }, (_, week) => (
            <span
              key={week}
              className={`fill-in h-2 flex-1 rounded-full ${week < CURRENT_WEEK ? "bg-royal" : "bg-[#e4e8f0]"}`}
            />
          ))}
        </div>
        <p className="mt-2.5 text-[13px] text-[#5b6275]">Save ₦5,000 more each week · 🔥 6-week streak</p>
      </div>
    </div>
  );
}

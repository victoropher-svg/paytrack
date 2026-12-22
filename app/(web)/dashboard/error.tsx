"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-[520px] py-20 text-center">
      <h1 className="display text-[clamp(32px,4vw,46px)]">We couldn&apos;t load your money.</h1>
      <p className="mt-4 text-[17px] leading-[1.5] text-ink-2">
        Nothing has been lost. The connection to your data failed, so try again in a moment.
      </p>
      <button
        type="button"
        onClick={() => {
          reset();
          window.location.reload();
        }}
        className="press brand-fill mt-7 h-12 rounded-full px-6 font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}

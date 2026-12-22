import type { ReactNode } from "react";
import { TransitionLink } from "@/components/transitions/transition-link";
import { Photo } from "@/components/ui/photo";
import type { StepsSection } from "@/lib/content/types";

const stepVisuals: Record<StepsSection["steps"][number]["visual"], ReactNode> = {
  accounts: (
    <div className="flex flex-wrap gap-1.5 text-[13px]">
      <span className="rounded-full bg-white/10 px-3 py-[7px]">GTBank</span>
      <span className="rounded-full bg-white/10 px-3 py-[7px]">Cash</span>
      <span className="rounded-full bg-royal px-3 py-[7px]">+ Dollar account</span>
    </div>
  ),
  entry: (
    <div className="text-[40px] font-bold tracking-[-0.04em] tabular-nums">
      −₦4,500
      <span className="ml-1 inline-block h-[34px] w-[3px] translate-y-1 bg-[#4a7bff]" />
    </div>
  ),
  total: (
    <div className="w-fit bg-linear-to-r from-[#9fb4ff] to-[#9fe0ff] bg-clip-text text-[40px] font-bold tracking-[-0.04em] text-transparent tabular-nums">
      ₦184,500
    </div>
  ),
};

export function Steps({ anchor, eyebrow, heading, body, ctaLabel, ctaHref, image, steps }: StepsSection) {
  return (
    <section
      id={anchor ?? undefined}
      className="relative mt-30 overflow-hidden bg-[#070a16] text-[#f3f5fa]"
      style={{
        // Two soft glows as gradients: the design's 140px blur filters are costly to paint on phones.
        backgroundImage:
          "radial-gradient(700px circle at calc(100% - 60px) 380px, rgb(47 84 235 / 0.5), transparent), radial-gradient(560px circle at 60px 100%, rgb(14 165 233 / 0.25), transparent)",
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-20 w-full">
        <path d="M0 0 H1440 V0 C1100 0 900 80 560 80 H0 Z" fill="var(--page)" />
      </svg>
      <div className="wrap pt-15 pb-27">
        <div className="flex flex-wrap items-center gap-12">
          <div data-reveal className="flex-[1_1_min(440px,100%)]">
            <p className="eyebrow text-[#9fb4ff]">{eyebrow}</p>
            <h2 className="display mt-4 text-[clamp(38px,5vw,72px)] leading-[0.98] tracking-[-0.05em]">{heading}</h2>
            <p className="mt-5 max-w-[480px] text-lg leading-[1.55] text-[#b9c0d4]">{body}</p>
            <TransitionLink
              href={ctaHref}
              className="press group mt-7.5 inline-flex h-14 items-center gap-2.5 rounded-[14px] bg-[linear-gradient(135deg,#1631b8,#3d6df0)] px-6.5 text-[17px] font-bold shadow-[0_20px_40px_-18px_rgb(74_123_255/0.8)]"
            >
              {ctaLabel}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </TransitionLink>
          </div>
          {image && (
            <Photo
              image={image}
              sizes="(max-width: 900px) 100vw, 620px"
              data-reveal="zoom"
              className="h-auto min-h-[480px] min-w-0 flex-[1_1_min(380px,100%)] rounded-[32px] border border-white/12 object-cover"
            />
          )}
        </div>
        <ol className="mt-18 grid gap-3 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step._key}
              data-reveal
              className="flex min-h-[230px] flex-col justify-between gap-6 rounded-[26px] border border-white/10 bg-white/5 p-7 shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]"
            >
              <div aria-hidden="true">{stepVisuals[step.visual]}</div>
              <div>
                <p aria-hidden="true" className="font-mono text-[13px] text-[#9fb4ff]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-1.5 text-[15px] text-[#b9c0d4]">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

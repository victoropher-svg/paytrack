import type { ReactNode } from "react";
import { LockIcon } from "@/components/ui/icons";
import { Photo } from "@/components/ui/photo";
import { AccountsVisual } from "@/components/visuals/accounts";
import { CurrenciesVisual } from "@/components/visuals/currencies";
import { InvoicesVisual } from "@/components/visuals/invoices";
import { PlansVisual } from "@/components/visuals/plans";
import { RemindersVisual } from "@/components/visuals/reminders";
import { SavingsVisual } from "@/components/visuals/savings";
import type { CardVisual, FeatureCard, FeatureCardsSection, Tone } from "@/lib/content/types";

const tones: Record<Tone, string> = {
  blue: "bg-(--tint-blue)",
  violet: "bg-(--tint-violet)",
  sky: "bg-(--tint-sky)",
  slate: "bg-(--tint-slate)",
  brand: "bg-[linear-gradient(160deg,#0b1e73_0%,#1f45d6_52%,#2f64e6_100%)] text-white",
};

const visuals: Record<Exclude<CardVisual, "plans">, ReactNode> = {
  none: null,
  currencies: <CurrenciesVisual />,
  accounts: <AccountsVisual />,
  savings: <SavingsVisual />,
  reminders: <RemindersVisual />,
  invoices: <InvoicesVisual />,
};

export function FeatureCards({ anchor, cards }: FeatureCardsSection) {
  return (
    <section id={anchor ?? undefined} className="wrap flex flex-wrap gap-3.5 pt-3.5">
      {cards.map((card) => (
        <Card key={card._key} {...card} />
      ))}
    </section>
  );
}

function Card({ eyebrow, heading, body, chips, tone, visual, image, width }: FeatureCard) {
  const isBrand = tone === "brand";
  const isHalf = width === "half";
  // Beside a photo or in a half-width slot there's only room to stack.
  const stacked = isHalf || Boolean(image);

  const copy = (
    <>
      <p className={`eyebrow ${isBrand ? "text-[#9fe0ff]" : ""}`}>{eyebrow}</p>
      <h3 className="display mt-3.5 text-[clamp(30px,3.4vw,46px)]">{heading}</h3>
      <p className={`mt-4 max-w-[520px] text-[17px] leading-[1.55] ${isBrand ? "text-white/85" : "text-ink-2"}`}>
        {body}
      </p>
      {chips && chips.length > 0 && (
        <ul className="mt-5.5 flex flex-wrap gap-2">
          {chips.map((chip, index) => (
            <li
              key={chip}
              className="flex h-[38px] items-center gap-2 rounded-full border border-line bg-card px-3.5 text-sm font-semibold text-ink"
            >
              {index === 0 && visual === "accounts" && <LockIcon size={15} />}
              {chip}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  return (
    <div data-reveal className={`flex min-w-0 flex-wrap gap-3.5 ${isHalf ? "flex-[1_1_min(420px,100%)]" : "w-full"}`}>
      {image && (
        <Photo
          image={image}
          sizes="(max-width: 900px) 100vw, 460px"
          className="h-[460px] min-w-0 flex-[1_1_min(300px,100%)] rounded-[32px] object-cover min-[901px]:h-auto"
        />
      )}
      <article
        className={`lift relative flex min-w-0 overflow-hidden rounded-[32px] p-[clamp(22px,4vw,56px)] ${tones[tone]} ${
          stacked ? "flex-col justify-between gap-7" : "flex-wrap items-center gap-10"
        } ${image ? "flex-[2_1_min(520px,100%)]" : "w-full"}`}
      >
        {isBrand && (
          <div
            aria-hidden="true"
            className="absolute -top-36 -right-30 h-[700px] w-40 -rotate-32 bg-[linear-gradient(180deg,transparent,rgb(159_224_255/0.4)_50%,transparent)]"
          />
        )}
        {visual === "plans" ? (
          // The plan picker sits under the copy and drives the panel beside it.
          <PlansVisual>{copy}</PlansVisual>
        ) : (
          <>
            <div className={`relative ${stacked ? "" : "flex-[1_1_min(380px,100%)]"}`}>{copy}</div>
            {visual !== "none" && (
              <div className={`relative min-w-0 ${stacked ? "" : "flex-[1_1_min(400px,100%)]"}`}>{visuals[visual]}</div>
            )}
          </>
        )}
      </article>
    </div>
  );
}

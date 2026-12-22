import { TransitionLink } from "@/components/transitions/transition-link";
import { Highlighted } from "@/components/ui/highlighted";
import { PlusIcon } from "@/components/ui/icons";
import { Photo } from "@/components/ui/photo";
import type { HeroSection } from "@/lib/content/types";
import styles from "./hero.module.css";

const COINS = ["₦", "$", "£"];

export function Hero(hero: HeroSection) {
  return (
    <section className={styles.hero}>
      <div aria-hidden="true" data-drift="220" className={styles.band} />
      <div aria-hidden="true" data-drift="140" className={styles.ghost}>
        PAYTRACK
      </div>

      <div className="wrap relative z-2 pt-6 pb-16">
        <div className={styles.grid}>
          <div className={`${styles.stat} enter`}>
            <div aria-hidden="true" className="flex justify-center -space-x-2">
              {COINS.map((symbol) => (
                <span
                  key={symbol}
                  className="grid size-[42px] place-items-center rounded-full bg-card font-bold text-brand shadow-[0_0_0_3px_var(--hero-page)]"
                >
                  {symbol}
                </span>
              ))}
            </div>
            <p className="brand-text mt-5 text-[54px] leading-none font-bold tracking-[-0.05em] tabular-nums">
              {hero.statValue}
            </p>
            <p className="mx-auto mt-2.5 max-w-[130px] text-[15px] leading-[1.4] text-mute">{hero.statLabel}</p>
          </div>

          <div className="relative min-w-0">
            {hero.image && (
              <Photo
                // A cut-out: the blurred preview would show as a smudged box behind her.
                image={{ ...hero.image, blur: null }}
                className={styles.photo}
                sizes="(max-width: 600px) 330px, 545px"
                preload
                fetchPriority="high"
              />
            )}
            <TransitionLink href={hero.ctaHref} className={`${styles.cta} enter [--enter-delay:300ms]`}>
              <span aria-hidden="true" className={styles.ring} />
              <span className={`${styles.orb} brand-fill`}>
                <PlusIcon />
              </span>
              <span className="max-w-[8.5em]">{hero.ctaLabel}</span>
            </TransitionLink>
          </div>

          <div className={`${styles.heading} enter`}>
            <h1 className="display text-[clamp(38px,3.9vw,58px)]">
              <Highlighted text={hero.heading} highlight={hero.highlight} />
            </h1>
            <p className={`${styles.sub} mt-4.5 max-w-[340px] text-base leading-[1.55] text-ink-2`}>
              {hero.subheading}
            </p>
          </div>
        </div>

        <div className={`${styles.panel} enter [--enter-delay:200ms]`}>
          <div className="flex-[1_1_280px]">
            <h2 className="text-[28px] leading-[1.08] font-bold tracking-[-0.04em]">{hero.panelHeading}</h2>
            <p className="mt-4.5 text-[15px] leading-[1.55] text-mute">{hero.panelBody}</p>
          </div>
          <IncomeLines />
        </div>
      </div>
      <div aria-hidden="true" className={styles.floor} />
    </section>
  );
}

function IncomeLines() {
  return (
    <svg
      viewBox="0 0 270 130"
      role="img"
      aria-label="Income lines moving up and down, with a $600 payment marked"
      className="w-[270px] max-w-full"
    >
      <defs>
        <linearGradient id="income-line" x1="0" x2="1">
          <stop offset="0" stopColor="#9FE0FF" />
          <stop offset="1" stopColor="#2F54EB" />
        </linearGradient>
      </defs>
      <path
        pathLength={1}
        className="draw"
        d="M0 70 C30 40 50 40 75 70 S120 100 150 60 S200 10 230 40 S260 70 270 60"
        fill="none"
        stroke="#9FE0FF"
        strokeWidth="2.5"
      />
      <path
        pathLength={1}
        className="draw"
        d="M0 95 C40 95 60 60 95 80 S140 120 160 70 S195 20 220 30 S255 60 270 50"
        fill="none"
        stroke="url(#income-line)"
        strokeWidth="3"
      />
      <path d="M0 62 H270" fill="none" stroke="var(--line)" strokeDasharray="3 5" />
      <circle cx="160" cy="70" r="5" fill="#2F54EB" />
      <rect x="170" y="50" width="62" height="22" rx="11" fill="#2F54EB" />
      <text x="201" y="65" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">
        +$600 ↗
      </text>
    </svg>
  );
}

"use client";

import { useState } from "react";
import type { ObjectIntroSection } from "@/lib/content/types";

export function AudienceSwitch({ audiences }: { audiences: NonNullable<ObjectIntroSection["audiences"]> }) {
  const [selected, setSelected] = useState(audiences[0]._key);

  return (
    <>
      <div
        role="group"
        aria-label="Show features for"
        className="mt-6.5 inline-flex rounded-full border border-line bg-surface p-[5px]"
      >
        {audiences.map(({ _key, label }) => (
          <button
            key={_key}
            type="button"
            aria-pressed={_key === selected}
            onClick={() => setSelected(_key)}
            className="h-11 rounded-full px-5.5 text-[15px] font-semibold text-ink-2 transition-colors aria-pressed:bg-ink aria-pressed:text-page"
          >
            {label}
          </button>
        ))}
      </div>
      {/* All lines share one grid cell, so switching never changes the height
          above the pinned section and ScrollTrigger's measurements stay right. */}
      <div className="mx-auto mt-4 grid max-w-[560px] text-[17px] leading-normal text-mute">
        {audiences.map(({ _key, line }) => (
          <p
            key={_key}
            className="col-start-1 row-start-1 transition-opacity duration-300 data-[hidden=true]:invisible data-[hidden=true]:opacity-0"
            data-hidden={_key !== selected}
          >
            {line}
          </p>
        ))}
      </div>
    </>
  );
}

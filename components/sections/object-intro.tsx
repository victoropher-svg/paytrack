import { BrandObject } from "@/components/brand-object/brand-object";
import { Highlighted } from "@/components/ui/highlighted";
import type { ObjectIntroSection } from "@/lib/content/types";
import { AudienceSwitch } from "./audience-switch";

export function ObjectIntro({ anchor, heading, highlight, audiences }: ObjectIntroSection) {
  return (
    <section id={anchor ?? undefined} className="wrap pt-20 text-center">
      <BrandObject />
      <h2 data-reveal className="display mx-auto mt-6 max-w-[820px] text-[clamp(36px,4.6vw,64px)]">
        <Highlighted text={heading} highlight={highlight} />
      </h2>
      {audiences && audiences.length > 0 && <AudienceSwitch audiences={audiences} />}
    </section>
  );
}

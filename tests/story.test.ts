import { describe, expect, it } from "vitest";
import { fallbackPages } from "@/lib/content/fallback/pages";
import { naira } from "@/lib/format";
import { runningBalances } from "@/lib/story";

describe("scroll story", () => {
  it("arrives at the number shown everywhere else on the home page", () => {
    const story = fallbackPages[0].sections.find((section) => section._type === "scrollStory");
    expect(runningBalances(story!).map(naira)).toEqual(["₦310,000", "₦232,000", "₦200,000", "₦184,500"]);
  });
});

describe("naira", () => {
  it("rounds, groups thousands and uses a real minus sign", () => {
    expect(naira(1234567.6)).toBe("₦1,234,568");
    expect(naira(-4500)).toBe("−₦4,500");
  });
});

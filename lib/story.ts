import type { ScrollStorySection } from "./content/types";

/**
 * The balance after each step of the scroll story, starting with the opening
 * amount. The total is always computed, so an editor can change any figure in
 * Sanity without the sum on the page going wrong.
 */
export function runningBalances(story: Pick<ScrollStorySection, "openingAmount" | "deductions">): number[] {
  const balances = [story.openingAmount];
  for (const { amount } of story.deductions) {
    balances.push(balances[balances.length - 1] - amount);
  }
  return balances;
}

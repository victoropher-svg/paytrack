import type { Bill } from "./types";

const lagosDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" });

export const today = () => lagosDate.format(new Date());
export const monthOf = (date: string) => date.slice(0, 7);

export function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function addDays(date: string, days: number) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** Lands on `day`, or on the last day of a month too short to have it. */
export function addMonths(date: string, months: number, day = Number(date.slice(8))) {
  const [year, month] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** The last `count` months as "2026-12", oldest first. */
export const lastMonths = (date: string, count: number) =>
  Array.from({ length: count }, (_, index) => monthOf(addMonths(`${monthOf(date)}-01`, index - count + 1)));

/** When a bill is due again after its current date, or null if it doesn't repeat. */
export function nextDue({ due, repeat, anchorDay }: Pick<Bill, "due" | "repeat" | "anchorDay">) {
  if (repeat === "once") return null;
  if (repeat === "weekly") return addDays(due, 7);
  return addMonths(due, repeat === "monthly" ? 1 : 12, anchorDay);
}

import { currencies } from "./money/currency";
import type { Currency } from "./money/types";

const nairaFormat = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

/** 184500 → "₦184,500". Negative amounts use a true minus sign, as in the design. */
export function naira(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  return `${sign}₦${nairaFormat.format(Math.abs(Math.round(amount)))}`;
}

/** For saved amounts in any currency. Foreign ones always show cents, as banks do. */
export function amountIn(currency: Currency, minor: number): string {
  if (currency === "NGN") return money(minor);
  const text = (Math.abs(minor) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2 });
  return `${minor < 0 ? "−" : ""}${currencies[currency].symbol}${text}`;
}

/** For saved amounts, which are in kobo. Shows the kobo only when there are any. */
export function money(kobo: number): string {
  if (kobo % 100 === 0) return naira(kobo / 100);
  const text = (Math.abs(kobo) / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 });
  return `${kobo < 0 ? "−" : ""}₦${text}`;
}

/** 1240000 → "₦1.24m", for places too narrow for the full figure. */
export function compactNaira(amount: number): string {
  if (Math.abs(amount) < 1_000_000) return `${naira(amount / 1000)}k`;
  return `₦${parseFloat((amount / 1_000_000).toFixed(2))}m`;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

export function longDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

const shortDateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** "2026-12-22" → "22 Dec". */
export const shortDate = (date: string) => shortDateFormat.format(new Date(date));

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-12" → "December 2026". */
export const monthName = (month: string) => monthFormat.format(new Date(`${month}-01`));

const hourFormat = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Lagos" });

export function greetingAt(date: Date): string {
  const hour = Number(hourFormat.format(date));
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

import type { Account, Currency } from "./types";

export const currencies: Record<Currency, { symbol: string; label: string }> = {
  NGN: { symbol: "₦", label: "Naira (₦)" },
  USD: { symbol: "$", label: "US dollar ($)" },
  GBP: { symbol: "£", label: "Pound (£)" },
  EUR: { symbol: "€", label: "Euro (€)" },
};

export const currencyIds = Object.keys(currencies) as Currency[];

/** Cents and a rate in kobo per dollar, to kobo. */
export const toNaira = (amount: number, rate: number | null) =>
  rate === null ? amount : Math.round((amount * rate) / 100);

/** What an account holds, at the rate its owner last set. Past payments keep the rates they arrived at. */
export const nairaValue = ({ balance, rate }: Pick<Account, "balance" | "rate">) => toNaira(balance, rate);

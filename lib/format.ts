const nairaFormat = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

/** 184500 → "₦184,500". Negative amounts use a true minus sign, as in the design. */
export function naira(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  return `${sign}₦${nairaFormat.format(Math.abs(Math.round(amount)))}`;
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

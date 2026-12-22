const nairaFormat = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

/** 184500 → "₦184,500". Negative amounts use a true minus sign, as in the design. */
export function naira(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  return `${sign}₦${nairaFormat.format(Math.abs(Math.round(amount)))}`;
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

const hourFormat = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Lagos" });

export function greetingAt(date: Date): string {
  const hour = Number(hourFormat.format(date));
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

import { isDate } from "./dates";

export type FormState = {
  /** A problem with the whole form. */
  message?: string;
  errors?: Record<string, string>;
  /** Sent back so a failed attempt doesn't empty the form. */
  values?: Record<string, string>;
  /** Shown once it worked. */
  saved?: string;
};

export class InvalidForm extends Error {
  constructor(readonly errors: Record<string, string>) {
    super("The form has mistakes in it.");
  }
}

/** ₦10 billion. Anything above it is a typo. */
export const MAX_KOBO = 1_000_000_000_000;

/** "₦4,500.50" → 450050, or null when it isn't an amount. */
export function parseMoney(input: string): number | null {
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(input.replace(/[₦$£€,\s]/g, "").replace("−", "-"));
  if (!match) return null;
  const kobo = Number(match[2]) * 100 + Number((match[3] ?? "").padEnd(2, "0"));
  if (kobo > MAX_KOBO) return null;
  return match[1] && kobo ? -kobo : kobo;
}

export const formValues = (form: FormData) =>
  Object.fromEntries(
    // React adds its own fields, which start with a dollar sign.
    [...form].filter((entry): entry is [string, string] => typeof entry[1] === "string" && !entry[0].startsWith("$")),
  );

/** Reads fields one by one, then reports every mistake at once from `check()`. */
export function readForm(form: FormData) {
  const errors: Record<string, string> = {};
  const raw = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const fail = <T>(name: string, message: string, value: T) => {
    errors[name] = message;
    return value;
  };

  return {
    raw,
    fail: (name: string, message: string) => void fail(name, message, null),
    text(name: string, missing?: string) {
      const value = raw(name).replace(/\s+/g, " ").slice(0, 60);
      return !value && missing ? fail(name, missing, "") : value;
    },
    money(name: string, { min = 1 }: { min?: number } = {}) {
      const kobo = parseMoney(raw(name));
      if (kobo === null) return fail(name, "Enter an amount, like 4,500.", 0);
      return kobo < min ? fail(name, min > 0 ? "Enter an amount above zero." : "This can't be below zero.", 0) : kobo;
    },
    date(name: string, { min = "2000-01-01", max = "2100-01-01", outside = "Choose another date." } = {}) {
      const value = raw(name);
      if (!isDate(value)) return fail(name, "Choose a date.", "");
      return value < min || value > max ? fail(name, outside, "") : value;
    },
    oneOf<T extends string>(name: string, allowed: readonly T[], message = "Choose one."): T {
      const value = raw(name) as T;
      return allowed.includes(value) ? value : fail(name, message, allowed[0]);
    },
    check() {
      if (Object.keys(errors).length) throw new InvalidForm(errors);
    },
  };
}

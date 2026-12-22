import { describe, expect, it } from "vitest";
import { readLogin, readSignup } from "@/lib/auth/validate";
import { safeToSpend } from "@/lib/dashboard-sample";
import { compactNaira, greetingAt } from "@/lib/format";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

describe("sign-up form", () => {
  it("tidies the name and email but never the password", () => {
    const result = readSignup(
      form({ name: "  Tobi   Adeyemi ", email: " Tobi@Example.com ", password: " spaces ok " }),
    );
    expect(result).toEqual({ name: "Tobi Adeyemi", email: "tobi@example.com", password: " spaces ok ", errors: {} });
  });

  it("reports every missing field at once", () => {
    expect(Object.keys(readSignup(form({})).errors)).toEqual(["name", "email", "password"]);
  });

  it("refuses short passwords and broken emails", () => {
    const { errors } = readSignup(form({ name: "Tobi", email: "tobi@example", password: "1234567" }));
    expect(errors.email).toBeDefined();
    expect(errors.password).toContain("8");
  });
});

it("login doesn't enforce the password length, so older accounts still work", () => {
  expect(readLogin(form({ email: "tobi@example.com", password: "short" })).errors).toEqual({});
});

it("the dashboard's safe-to-spend figure is the sum of its lines", () => {
  expect(safeToSpend.lines.reduce((sum, { amount }) => sum + amount, 0)).toBe(safeToSpend.total);
});

it("shortens naira and greets in Lagos time", () => {
  expect(compactNaira(1_240_000)).toBe("₦1.24m");
  expect(compactNaira(612_000)).toBe("₦612k");
  expect(greetingAt(new Date("2026-12-21T23:30:00Z"))).toBe("Good morning");
  expect(greetingAt(new Date("2026-12-21T16:30:00Z"))).toBe("Good evening");
});

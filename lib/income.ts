/** The answers on the welcome screen. The value is the income category each one starts with. */
export const incomeKinds = [
  { value: "client", label: "Freelancer", detail: "Client payments, often in dollars", as: "a freelancer" },
  { value: "salary", label: "Salaried", detail: "Same amount, same day each month", as: "salaried" },
  { value: "sales", label: "I run a business", detail: "Sales, staff and suppliers", as: "a business" },
] as const;

export type IncomeKind = (typeof incomeKinds)[number]["value"];

export const asIncomeKind = (value: unknown): IncomeKind | null =>
  incomeKinds.find((kind) => kind.value === value)?.value ?? null;

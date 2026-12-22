export const expenseCategories = {
  food: "Food & groceries",
  transport: "Transport",
  data: "Data & airtime",
  family: "Family support",
  rent: "Rent",
  bills: "Bills & subscriptions",
  health: "Health",
  fun: "Fun",
  tax: "Tax",
  other: "Other",
};

export const incomeCategories = {
  client: "Client work",
  salary: "Salary",
  sales: "Business sales",
  gift: "Gift",
  refund: "Refund",
  other: "Other",
};

export function categoryLabel(kind: "expense" | "income" | "transfer", category: string | null): string {
  if (kind === "transfer") return "Transfer · not counted";
  const labels: Record<string, string> = kind === "income" ? incomeCategories : expenseCategories;
  return labels[category ?? "other"] ?? "Other";
}

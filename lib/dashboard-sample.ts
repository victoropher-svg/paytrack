/**
 * The figures from the design. Accounts are real but there is no way to add
 * money yet, so everyone sees this sample, and the page says so.
 */
export const safeToSpend = {
  total: 184_500,
  until: "22 Dec",
  perDay: 30_750,
  lines: [
    { label: "Cash you have", amount: 310_000 },
    { label: "Bills before income", amount: -78_000 },
    { label: "Tax set-aside", amount: -32_000 },
    { label: "Goals", amount: -15_500 },
  ],
};

export type Month = { label: string; income: number; spending: number; isForecast?: boolean };

export const months: Month[] = [
  { label: "Jan", income: 780_000, spending: 560_000 },
  { label: "Feb", income: 950_000, spending: 610_000 },
  { label: "Mar", income: 640_000, spending: 590_000 },
  { label: "Apr", income: 1_020_000, spending: 640_000 },
  { label: "May", income: 880_000, spending: 600_000 },
  { label: "Jun", income: 1_150_000, spending: 680_000 },
  { label: "Jul", income: 900_000, spending: 620_000 },
  { label: "Aug", income: 1_300_000, spending: 710_000 },
  { label: "Sep", income: 700_000, spending: 580_000 },
  { label: "Oct", income: 1_100_000, spending: 660_000 },
  { label: "Nov", income: 1_050_000, spending: 640_000 },
  { label: "Dec", income: 1_240_000, spending: 612_000 },
];

export const forecast: Month[] = [
  { label: "Jan", income: 1_000_000, spending: 600_000, isForecast: true },
  { label: "Feb", income: 1_000_000, spending: 600_000, isForecast: true },
];

export const upcoming = [
  { day: 19, name: "Spectranet", note: "Due in 3 days", amount: 18_500, isSoon: true },
  { day: 20, name: "DStv Compact", note: "GTBank", amount: 14_500 },
  { day: 24, name: "Generator fuel", note: "Recurring · Cash", amount: 25_000 },
  { day: 28, name: "Ajo contribution", note: "Kuda", amount: 20_000 },
];

export type Transaction = {
  kind: "in" | "out" | "move";
  name: string;
  category: string;
  account: string;
  date: string;
  amount: string;
};

export const transactions: Transaction[] = [
  {
    kind: "in",
    name: "Acme Studio · INV-014",
    category: "Client work",
    account: "Grey USD",
    date: "15 Dec",
    amount: "+$600.00",
  },
  { kind: "out", name: "Bolt", category: "Transport", account: "GTBank Current", date: "15 Dec", amount: "−₦4,500" },
  { kind: "out", name: "Shoprite Lekki", category: "Groceries", account: "Kuda", date: "14 Dec", amount: "−₦38,200" },
  {
    kind: "move",
    name: "To PiggyVest",
    category: "Transfer · not counted",
    account: "Kuda → PiggyVest",
    date: "14 Dec",
    amount: "₦50,000",
  },
  {
    kind: "in",
    name: "Brightwave Ltd",
    category: "Client work",
    account: "Payoneer GBP",
    date: "13 Dec",
    amount: "+£180.00",
  },
  {
    kind: "out",
    name: "Mum",
    category: "Family support",
    account: "GTBank Current",
    date: "12 Dec",
    amount: "−₦30,000",
  },
];

export const budgets = [
  {
    name: "Food & groceries",
    spent: 96_400,
    limit: 120_000,
    expected: 113_000,
    note: "80% used · on pace for ₦113,000",
  },
  { name: "Family support", spent: 60_000, limit: 60_000, expected: 60_000, note: "Limit reached" },
  { name: "Transport", spent: 31_500, limit: 50_000, expected: 41_500 },
  { name: "Data & airtime", spent: 14_000, limit: 25_000, expected: 18_500 },
];

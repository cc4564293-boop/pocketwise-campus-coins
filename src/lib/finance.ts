export type TxType = "income" | "expense";

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TxType;
  category: string;
  amount: number;
  note?: string;
  createdAt: number;
}

export interface Goal {
  target: number;
  date: string; // YYYY-MM-DD
}

export const INCOME_CATEGORIES = ["Pocket Money", "Part-time Job", "Gift", "Scholarship", "Other Income"];
export const EXPENSE_CATEGORIES = ["Food", "Transport", "Books & Stationery", "Entertainment", "Shopping", "Mobile & Internet", "Other"];

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);

/** Returns true only for a real calendar date in YYYY-MM-DD form (rejects 2025-02-30 etc.). */
export function isValidDateString(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number) as [number, number, number];
  if (y < 1900 || y > 2100) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function todayString(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

export interface TxInput {
  date: string;
  type: string;
  category: string;
  amount: string;
  note: string;
}

export function validateTx(input: TxInput, today = todayString()): Record<string, string> {
  const e: Record<string, string> = {};
  if (!input.date) e["date"] = "Date is required";
  else if (!isValidDateString(input.date)) e["date"] = "Enter a real calendar date";
  else if (input.date > today) e["date"] = "Date cannot be in the future";
  if (input.type !== "income" && input.type !== "expense") e["type"] = "Choose income or expense";
  const cats = input.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (!input.category) e["category"] = "Category is required";
  else if (!cats.includes(input.category)) e["category"] = "Pick a valid category";
  const amt = Number(input.amount);
  if (input.amount.trim() === "") e["amount"] = "Amount is required";
  else if (!Number.isFinite(amt)) e["amount"] = "Amount must be a number";
  else if (amt <= 0) e["amount"] = "Amount must be greater than zero";
  else if (amt > 10_000_000) e["amount"] = "Amount is too large";
  if (input.note.length > 200) e["note"] = "Note must be under 200 characters";
  return e;
}

export function validateGoal(target: string, date: string, today = todayString()): Record<string, string> {
  const e: Record<string, string> = {};
  const t = Number(target);
  if (target.trim() === "" || !Number.isFinite(t) || t <= 0) e["target"] = "Enter a positive target amount";
  if (!date || !isValidDateString(date)) e["date"] = "Enter a real calendar date";
  else if (date <= today) e["date"] = "Target date must be in the future";
  return e;
}

export function sortNewestFirst(txs: Transaction[]): Transaction[] {
  return [...txs].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1));
}

export function totals(txs: Transaction[]) {
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

export function expenseByCategory(txs: Transaction[]) {
  const map = new Map<string, number>();
  for (const t of txs) if (t.type === "expense") map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  return [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(from + "T00:00:00Z");
  const b = Date.parse(to + "T00:00:00Z");
  return Math.round((b - a) / 86_400_000);
}

/** Amount per day still needed to reach the goal by its date; null if date passed. */
export function dailySavingNeeded(goal: Goal, balance: number, today = todayString()) {
  const days = daysBetween(today, goal.date);
  const remaining = Math.max(0, goal.target - Math.max(0, balance));
  if (days <= 0) return { days, remaining, perDay: null as number | null };
  return { days, remaining, perDay: remaining / days };
}

export function largestCategoryShare(txs: Transaction[]) {
  const cats = expenseByCategory(txs);
  const total = cats.reduce((s, c) => s + c.value, 0);
  const top = cats[0];
  if (!top || total === 0) return null;
  return { name: top.name, amount: top.value, percent: (top.value / total) * 100 };
}

export function sampleData(today = new Date()): Transaction[] {
  const d = (offset: number) => {
    const x = new Date(today);
    x.setDate(x.getDate() - offset);
    return todayString(x);
  };
  const rows: Array<[number, TxType, string, number, string]> = [
    [28, "income", "Pocket Money", 5000, "Monthly allowance from parents"],
    [25, "expense", "Books & Stationery", 640, "Physics reference book"],
    [22, "expense", "Food", 320, "Canteen lunches"],
    [20, "income", "Part-time Job", 1800, "Weekend tutoring"],
    [18, "expense", "Transport", 450, "Metro card recharge"],
    [14, "expense", "Entertainment", 500, "Movie with friends"],
    [12, "expense", "Food", 280, "Cafe with study group"],
    [9, "expense", "Mobile & Internet", 299, "Prepaid plan"],
    [6, "income", "Gift", 1000, "Birthday gift from aunt"],
    [4, "expense", "Shopping", 899, "New backpack"],
    [2, "expense", "Food", 210, "Snacks"],
    [1, "expense", "Transport", 120, "Auto rickshaw"],
  ];
  return rows.map(([o, type, category, amount, note], i) => ({
    id: `sample-${i}`,
    date: d(o),
    type,
    category,
    amount,
    note,
    createdAt: i,
  }));
}

export function sampleGoal(today = new Date()): Goal {
  const x = new Date(today);
  x.setDate(x.getDate() + 60);
  return { target: 10000, date: todayString(x) };
}

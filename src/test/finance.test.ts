import { describe, expect, it } from "vitest";
import { dailySavingNeeded, isValidDateString, largestCategoryShare, totals, validateTx, type Transaction } from "@/lib/finance";

const tx = (type: "income" | "expense", category: string, amount: number): Transaction => ({ id: category + amount, date: "2026-01-01", type, category, amount, createdAt: 0 });

describe("finance rules", () => {
  it("rejects negative amounts and impossible dates", () => {
    const base = { date: "2026-01-01", type: "expense", category: "Food", amount: "100", note: "" };
    expect(validateTx(base, "2026-12-01")).toEqual({});
    expect(validateTx({ ...base, amount: "-5" }, "2026-12-01")["amount"]).toBeDefined();
    expect(isValidDateString("2026-02-30")).toBe(false);
    expect(validateTx({ ...base, date: "2026-12-05" }, "2026-12-01")["date"]).toBeDefined();
  });
  it("computes totals and balance", () => {
    expect(totals([tx("income", "Gift", 1000), tx("expense", "Food", 300)])).toEqual({ income: 1000, expense: 300, balance: 700 });
  });
  it("computes daily saving needed", () => {
    const r = dailySavingNeeded({ target: 1000, date: "2026-01-11" }, 500, "2026-01-01");
    expect(r.perDay).toBe(50);
  });
  it("computes largest category share", () => {
    const r = largestCategoryShare([tx("expense", "Food", 300), tx("expense", "Transport", 100)]);
    expect(r?.name).toBe("Food");
    expect(r?.percent).toBe(75);
  });
});

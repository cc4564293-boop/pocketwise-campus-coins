import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  EXPENSE_CATEGORIES, INCOME_CATEGORIES, todayString, validateTx,
  type Transaction, type TxInput, type TxType,
} from "@/lib/finance";

type Payload = Omit<Transaction, "id" | "createdAt">;

const selectCls =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function TransactionForm({
  initial, onSubmit, onCancel, submitLabel = "Add entry",
}: { initial?: Transaction; onSubmit: (p: Payload) => void; onCancel?: () => void; submitLabel?: string }) {
  const blank = (): TxInput => ({ date: todayString(), type: "expense", category: "", amount: "", note: "" });
  const [v, setV] = useState<TxInput>(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initial)
      setV({ date: initial.date, type: initial.type, category: initial.category, amount: String(initial.amount), note: initial.note ?? "" });
  }, [initial]);

  const cats = v.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const set = (k: keyof TxInput, val: string) => setV((p) => ({ ...p, [k]: val }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateTx(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const note = v.note.trim();
    onSubmit({ date: v.date, type: v.type as TxType, category: v.category, amount: Math.round(Number(v.amount) * 100) / 100, ...(note ? { note } : {}) });
    if (!initial) setV(blank());
  };

  const Err = ({ k }: { k: string }) => (errors[k] ? <p className="text-xs text-destructive">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1" role="radiogroup" aria-label="Type">
        {(["expense", "income"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={v.type === t}
            onClick={() => setV((p) => ({ ...p, type: t, category: "" }))}
            className={`rounded-md py-2 text-sm font-medium capitalize transition-all ${
              v.type === t ? (t === "income" ? "bg-primary text-primary-foreground shadow-glow" : "bg-expense text-expense-foreground") : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="tx-date">Date</Label>
          <Input id="tx-date" type="date" max={todayString()} value={v.date} onChange={(e) => set("date", e.target.value)} aria-invalid={!!errors["date"]} />
          <Err k="date" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tx-amount">Amount (₹)</Label>
          <Input id="tx-amount" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="0.00" value={v.amount} onChange={(e) => set("amount", e.target.value)} aria-invalid={!!errors["amount"]} />
          <Err k="amount" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="tx-category">Category</Label>
        <select id="tx-category" className={selectCls} value={v.category} onChange={(e) => set("category", e.target.value)} aria-invalid={!!errors["category"]}>
          <option value="">Select a category</option>
          {cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Err k="category" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="tx-note">Note (optional)</Label>
        <Textarea id="tx-note" rows={2} maxLength={200} placeholder="e.g. Lunch at canteen" value={v.note} onChange={(e) => set("note", e.target.value)} />
        <Err k="note" />
      </div>
      <div className="flex gap-2">
        <Button type="submit" className="flex-1 bg-gradient-primary text-primary-foreground hover:opacity-90">{submitLabel}</Button>
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

export { selectCls };

import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle, ArrowDownRight, ArrowUpRight, CalendarClock, PieChart as PieIcon, Pencil, PiggyBank,
  RotateCcw, Search, Target, Trash2, Wallet, X,
} from "lucide-react";
import { useFinance } from "@/hooks/use-finance";
import {
  EXPENSE_CATEGORIES, INCOME_CATEGORIES, dailySavingNeeded, expenseByCategory, formatINR,
  largestCategoryShare, sortNewestFirst, totals, validateGoal, type Transaction,
} from "@/lib/finance";
import { TransactionForm, selectCls } from "@/components/moneywise/TransactionForm";
import { CategoryChart } from "@/components/moneywise/CategoryChart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MoneyWise – Pocket Money and Savings Tracker" },
      { name: "description", content: "Track pocket money, expenses and savings goals in rupees." },
      { property: "og:title", content: "MoneyWise – Pocket Money and Savings Tracker" },
      { property: "og:description", content: "Track pocket money, expenses and savings goals in rupees." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-border bg-card/80 p-5 shadow-card backdrop-blur-sm ${className}`}>{children}</section>;
}

function Index() {
  const { txs, goal, ready, add, update, remove, setGoal, reset } = useFinance();
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const t = useMemo(() => totals(txs), [txs]);
  const byCat = useMemo(() => expenseByCategory(txs), [txs]);
  const top = useMemo(() => largestCategoryShare(txs), [txs]);
  const daily = goal ? dailySavingNeeded(goal, t.balance) : null;
  const progress = goal ? Math.min(100, Math.max(0, (t.balance / goal.target) * 100)) : 0;

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return sortNewestFirst(txs).filter(
      (x) =>
        (!cat || x.category === cat) &&
        (!from || x.date >= from) &&
        (!to || x.date <= to) &&
        (!s || x.category.toLowerCase().includes(s) || (x.note ?? "").toLowerCase().includes(s) || String(x.amount).includes(s)),
    );
  }, [txs, q, cat, from, to]);
  const hasFilter = q || cat || from || to;

  return (
    <div className="min-h-screen bg-background bg-gradient-page text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-primary shadow-glow">
              <Wallet className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-semibold tracking-tight">MoneyWise</h1>
              <p className="hidden text-xs text-muted-foreground sm:block">Pocket Money & Savings Tracker</p>
            </div>
          </div>
          <nav className="flex items-center gap-1 text-sm">
            {[["#dashboard", "Dashboard"], ["#add", "Add"], ["#history", "History"]].map(([h, l]) => (
              <a key={h} href={h} className="rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">{l}</a>
            ))}
            <Button variant="ghost" size="icon" title="Restore sample data" aria-label="Restore sample data"
              onClick={() => { reset(); toast.success("Sample data restored"); }}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Stats */}
        <div id="dashboard" className="grid scroll-mt-20 gap-4 sm:grid-cols-3">
          <Stat label="Total income" value={t.income} icon={<ArrowUpRight className="h-4 w-4" />} tone="primary" ready={ready} />
          <Stat label="Total expenses" value={t.expense} icon={<ArrowDownRight className="h-4 w-4" />} tone="expense" ready={ready} />
          <Stat label="Current balance" value={t.balance} icon={<Wallet className="h-4 w-4" />} tone="balance" ready={ready} />
        </div>

        {/* Smart alerts */}
        <div className="grid gap-4 md:grid-cols-2">
          <Alert icon={<CalendarClock className="h-5 w-5" />} title="Daily saving needed" testId="alert-daily">
            {!goal ? "Set a savings goal to see how much to save each day."
              : daily && daily.remaining === 0 ? <>Goal reached! Your balance covers your {formatINR(goal.target)} target. 🎉</>
              : daily && daily.perDay !== null ? <>Save <b className="text-primary">{formatINR(daily.perDay)}</b> per day for the next {daily.days} day{daily.days === 1 ? "" : "s"} to reach {formatINR(goal.target)}. {formatINR(daily.remaining)} to go.</>
              : <>Your goal date has passed with {formatINR(daily?.remaining ?? 0)} still to go. Set a new date.</>}
          </Alert>
          <Alert icon={<PieIcon className="h-5 w-5" />} title="Top spending category" warn={!!top && top.percent >= 40} testId="alert-top">
            {top ? <><b className="text-foreground">{top.name}</b> takes <b className={top.percent >= 40 ? "text-warning" : "text-primary"}>{top.percent.toFixed(1)}%</b> of your spending ({formatINR(top.amount)}).{top.percent >= 40 && " Consider cutting back here."}</>
              : "No expenses recorded yet."}
          </Alert>
          {t.balance < 0 && (
            <Alert icon={<AlertTriangle className="h-5 w-5" />} title="Overspending" warn>
              You've spent {formatINR(-t.balance)} more than you've received.
            </Alert>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-2">
            <GoalPanel goal={goal} balance={t.balance} progress={progress} onSave={(g) => { setGoal(g); toast.success("Savings goal saved"); }} />
          </Card>
          <Card className="lg:col-span-3">
            <h2 className="mb-4 font-semibold">Spending by category</h2>
            {ready && <CategoryChart data={byCat} />}
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="h-fit scroll-mt-20 lg:col-span-2">
            <div id="add" className="scroll-mt-24" />
            <h2 className="mb-4 font-semibold">Add entry</h2>
            <TransactionForm onSubmit={(p) => { add(p); toast.success(`${p.type === "income" ? "Income" : "Expense"} of ${formatINR(p.amount)} added`); }} />
          </Card>

          <Card className="lg:col-span-3">
            <div id="history" className="scroll-mt-24" />
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-semibold">History</h2>
              <span className="text-xs text-muted-foreground">{filtered.length} of {txs.length}</span>
            </div>
            <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative sm:col-span-2 lg:col-span-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input aria-label="Search transactions" placeholder="Search notes, categories, amounts…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <select aria-label="Filter by category" className={`${selectCls} sm:col-span-2 lg:col-span-2`} value={cat} onChange={(e) => setCat(e.target.value)}>
                <option value="">All categories</option>
                <optgroup label="Income">{INCOME_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</optgroup>
                <optgroup label="Expense">{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</optgroup>
              </select>
              <Input aria-label="From date" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
              <Input aria-label="To date" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
            </div>
            {hasFilter && (
              <Button variant="ghost" size="sm" className="mb-3" onClick={() => { setQ(""); setCat(""); setFrom(""); setTo(""); }}>
                <X className="mr-1 h-3.5 w-3.5" /> Clear filters
              </Button>
            )}
            <ul className="divide-y divide-border">
              {filtered.map((x) => (
                <li key={x.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3 animate-in fade-in">
                  <div className={`grid h-9 w-9 place-items-center rounded-full ${x.type === "income" ? "bg-primary/15 text-primary" : "bg-expense/15 text-expense"}`}>
                    {x.type === "income" ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{x.category}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {new Date(x.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {x.note ? ` · ${x.note}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`mr-1 text-sm font-semibold tabular-nums ${x.type === "income" ? "text-primary" : "text-expense"}`}>
                      {x.type === "income" ? "+" : "−"}{formatINR(x.amount)}
                    </span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${x.category}`} onClick={() => setEditing(x)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" aria-label={`Delete ${x.category}`} onClick={() => setDeleting(x)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </li>
              ))}
              {ready && filtered.length === 0 && (
                <li className="py-10 text-center text-sm text-muted-foreground">{txs.length ? "No transactions match your filters." : "No transactions yet. Add your first entry."}</li>
              )}
            </ul>
          </Card>
        </div>
        <p className="pb-4 text-center text-xs text-muted-foreground">All data stays in this browser. Sample data is fictional.</p>
      </main>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit transaction</DialogTitle></DialogHeader>
          {editing && (
            <TransactionForm initial={editing} submitLabel="Save changes" onCancel={() => setEditing(null)}
              onSubmit={(p) => { update(editing.id, p); setEditing(null); toast.success("Transaction updated"); }} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting && `${deleting.category} · ${formatINR(deleting.amount)}. This can't be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { if (deleting) { remove(deleting.id); toast.success("Transaction deleted"); } setDeleting(null); }}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Stat({ label, value, icon, tone, ready }: { label: string; value: number; icon: React.ReactNode; tone: "primary" | "expense" | "balance"; ready: boolean }) {
  const toneCls = tone === "primary" ? "bg-primary/15 text-primary" : tone === "expense" ? "bg-expense/15 text-expense" : "bg-gradient-primary text-primary-foreground";
  return (
    <Card className={tone === "balance" ? "border-primary/30 bg-gradient-card" : ""}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${toneCls}`}>{icon}</span>
      </div>
      <p className={`mt-3 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${tone === "balance" && value < 0 ? "text-destructive" : ""}`} data-testid={`stat-${tone}`}>
        {ready ? formatINR(value) : "—"}
      </p>
    </Card>
  );
}

function Alert({ icon, title, children, warn, testId }: { icon: React.ReactNode; title: string; children: React.ReactNode; warn?: boolean; testId?: string }) {
  return (
    <div data-testid={testId} className={`flex gap-3 rounded-2xl border p-4 ${warn ? "border-warning/40 bg-warning/10" : "border-primary/30 bg-primary/5"}`}>
      <span className={`mt-0.5 shrink-0 ${warn ? "text-warning" : "text-primary"}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

function GoalPanel({ goal, balance, progress, onSave }: { goal: { target: number; date: string } | null; balance: number; progress: number; onSave: (g: { target: number; date: string }) => void }) {
  const [editing, setEditing] = useState(false);
  const [target, setTarget] = useState("");
  const [date, setDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const open = () => { setTarget(goal ? String(goal.target) : ""); setDate(goal?.date ?? ""); setErrors({}); setEditing(true); };

  if (editing || !goal) {
    return (
      <form noValidate className="space-y-3" onSubmit={(e) => {
        e.preventDefault();
        const errs = validateGoal(target, date);
        setErrors(errs);
        if (Object.keys(errs).length) return;
        onSave({ target: Number(target), date });
        setEditing(false);
      }}>
        <h2 className="flex items-center gap-2 font-semibold"><Target className="h-4 w-4 text-primary" /> Savings goal</h2>
        <div className="space-y-1.5">
          <Label htmlFor="goal-target">Target amount (₹)</Label>
          <Input id="goal-target" type="number" min="1" placeholder="10000" value={target} onChange={(e) => setTarget(e.target.value)} />
          {errors["target"] && <p className="text-xs text-destructive">{errors["target"]}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="goal-date">Target date</Label>
          <Input id="goal-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          {errors["date"] && <p className="text-xs text-destructive">{errors["date"]}</p>}
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1 bg-gradient-primary text-primary-foreground hover:opacity-90">Save goal</Button>
          {goal && <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>}
        </div>
      </form>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold"><PiggyBank className="h-4 w-4 text-primary" /> Savings goal</h2>
        <Button variant="ghost" size="sm" onClick={open}>Edit goal</Button>
      </div>
      <p className="mt-4 text-3xl font-semibold tabular-nums">{formatINR(goal.target)}</p>
      <p className="text-sm text-muted-foreground">by {new Date(goal.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
      <div className="mt-6 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Saved {formatINR(Math.max(0, balance))}</span>
          <span className="font-semibold text-primary" data-testid="goal-percent">{progress.toFixed(0)}%</span>
        </div>
        <Progress value={progress} className="h-3 bg-muted [&>div]:bg-gradient-primary" aria-label="Savings progress" />
      </div>
    </div>
  );
}

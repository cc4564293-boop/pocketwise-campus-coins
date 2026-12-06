import { useCallback, useEffect, useState } from "react";
import { sampleData, sampleGoal, type Goal, type Transaction } from "@/lib/finance";

const TX_KEY = "moneywise.transactions.v1";
const GOAL_KEY = "moneywise.goal.v1";

export function useFinance() {
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [goal, setGoalState] = useState<Goal | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const rawTx = localStorage.getItem(TX_KEY);
      const rawGoal = localStorage.getItem(GOAL_KEY);
      setTxs(rawTx ? (JSON.parse(rawTx) as Transaction[]) : sampleData());
      setGoalState(rawGoal ? (JSON.parse(rawGoal) as Goal) : rawTx ? null : sampleGoal());
    } catch {
      setTxs(sampleData());
      setGoalState(sampleGoal());
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(TX_KEY, JSON.stringify(txs));
    if (goal) localStorage.setItem(GOAL_KEY, JSON.stringify(goal));
    else localStorage.removeItem(GOAL_KEY);
  }, [txs, goal, ready]);

  const add = useCallback((t: Omit<Transaction, "id" | "createdAt">) => {
    setTxs((p) => [...p, { ...t, id: crypto.randomUUID(), createdAt: Date.now() }]);
  }, []);
  const update = useCallback((id: string, t: Omit<Transaction, "id" | "createdAt">) => {
    setTxs((p) => p.map((x) => (x.id === id ? { ...x, ...t } : x)));
  }, []);
  const remove = useCallback((id: string) => setTxs((p) => p.filter((x) => x.id !== id)), []);
  const reset = useCallback(() => {
    setTxs(sampleData());
    setGoalState(sampleGoal());
  }, []);
  const clearAll = useCallback(() => {
    setTxs([]);
    setGoalState(null);
  }, []);

  return { txs, goal, ready, add, update, remove, setGoal: setGoalState, reset, clearAll };
}

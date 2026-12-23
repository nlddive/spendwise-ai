"use client";
import Bar from "@/components/Bar";
import { useStore } from "@/components/Shell";
import { CATEGORIES, monthKey, summarize } from "@/lib/finance";
export default function BudgetsPage() {
  const { txs, budgets, save, money } = useStore();
  const { byCategory } = summarize(txs, monthKey());
  return (<>
    <h1>Budgets</h1><p>Set a monthly limit. Clear the field to remove it.</p>
    {CATEGORIES.map((c) => { const limit = budgets[c], used = byCategory[c] ?? 0; return (
      <section key={c}>
        <label>limit for {c} <input type="number" min="0" value={limit ?? ""} onChange={(e) => { const next = { ...budgets }; const n = Number(e.target.value); if (n > 0) next[c] = n; else delete next[c]; save({ budgets: next }); }} /></label>
        {limit ? <Bar label={used > limit ? "Over limit" : "Used"} value={used} max={limit} text={`${money(used)} / ${money(limit)}`} /> : null}
      </section>); })}
  </>);
}

"use client";
import { useState } from "react";
import Bar from "@/components/Bar";
import { useStore } from "@/components/Shell";
import { monthKey, summarize } from "@/lib/finance";
export default function Reports() {
  const { txs, money } = useStore();
  const [n, setN] = useState(3);
  const months = Array.from({ length: n }, (_, i) => monthKey(i - n + 1));
  const rows = months.map((m) => ({ m, ...summarize(txs, m) }));
  const total = summarize(txs.filter((t) => months.includes(t.date.slice(0, 7))));
  const max = Math.max(...rows.map((r) => r.expense));
  return (<>
    <h1>Reports</h1>
    <label>Period <select value={n} onChange={(e) => setN(Number(e.target.value))}>{[3, 6, 12].map((x) => <option key={x} value={x}>Last {x} months</option>)}</select></label>
    <section><h2>Monthly spending</h2>{rows.map((r) => <Bar key={r.m} label={r.m} value={r.expense} max={max} text={money(r.expense)} />)}</section>
    <section><h2>By category</h2>{Object.entries(total.byCategory).sort((a, b) => b[1] - a[1]).map(([c, v]) => <Bar key={c} label={c} value={v} max={total.expense} text={`${money(v)} (${Math.round((v / total.expense) * 100)}%)`} />)}</section>
  </>);
}

"use client";
import Link from "next/link";
import Bar from "@/components/Bar";
import { useStore } from "@/components/Shell";
import { monthKey, summarize } from "@/lib/finance";
const COLORS = ["#4f46e5", "#0ea5a4", "#f59e0b", "#e11d48", "#8b5cf6", "#22a35a", "#0284c7", "#8a8fa3"];
export default function Dashboard() {
  const { txs, money } = useStore();
  const all = summarize(txs), m = summarize(txs, monthKey());
  const cats = Object.entries(m.byCategory).sort((a, b) => b[1] - a[1]);
  let at = 0;
  const stops = cats.map(([, v], i) => `${COLORS[i % 8]} ${at}% ${(at += (v / m.expense) * 100)}%`).join();
  const saved = m.income ? Math.round((m.balance / m.income) * 100) : 0;
  return (<>
    <h1>Overview</h1>
    <div className="hero">
      <div>Total balance<p className="huge">{money(all.balance)}</p>{m.income ? `You kept ${saved}% of this month’s income` : "No income recorded this month"}</div>
      <dl><dt>Income this month</dt><dd>{money(m.income)}</dd><dt>Spent this month</dt><dd>{money(m.expense)}</dd></dl>
    </div>
    <div className="cols">
      <section><h2>Where it went</h2>
        {m.expense ? <><div className="donut" role="img" aria-label="Spending by category" style={{ background: `conic-gradient(${stops})` }} />
          {cats.map(([c, v], i) => <div className="legend" key={c}><i style={{ background: COLORS[i % 8] }} />{c}<b>{money(v)}</b></div>)}</> : <p>No spending yet this month.</p>}
      </section>
      <section><h2>Monthly spending</h2>
        {[-2, -1, 0].map((o) => { const k = monthKey(o); const e = summarize(txs, k).expense; return <Bar key={k} label={k} value={e} max={Math.max(...[-2, -1, 0].map((x) => summarize(txs, monthKey(x)).expense))} text={money(e)} />; })}
      </section>
    </div>
    <section><h2>Recent transactions</h2>
      {[...txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((t) => <div className="legend" key={t.id}><span>{t.note || t.category}<small>{t.category}, {t.date}</small></span><b className={t.type}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</b></div>)}
      <p><Link href="/transactions">{txs.length ? "View all transactions" : "Add your first transaction"}</Link></p>
    </section>
  </>);
}

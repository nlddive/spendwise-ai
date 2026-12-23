"use client";
import { useState } from "react";
import { useStore } from "@/components/Shell";
import { localInsights, monthKey, summarize, type Summary } from "@/lib/finance";
export default function Insights() {
  const { txs, budgets, currency } = useStore();
  const summary: Summary = { ...summarize(txs, monthKey()), budgets, currency, previousExpense: summarize(txs, monthKey(-1)).expense };
  const [ai, setAi] = useState<string[] | null>(null);
  const [status, setStatus] = useState("Below is a summary calculated on your device.");
  const [busy, setBusy] = useState(false);
  async function ask() {
    setBusy(true);
    try {
      const res = await fetch("/api/insights", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(summary), signal: AbortSignal.timeout(35000) });
      const d = await res.json();
      setAi(d.source === "ai" ? d.insights : null);
      setStatus(d.source === "ai" ? "AI commentary (it can make mistakes)." : d.reason);
    } catch { setAi(null); setStatus("The AI service is unreachable, showing the local summary."); }
    setBusy(false);
  }
  return (<>
    <h1>AI insights</h1>
    <p>Only this month's totals, your budgets and last month's spending are sent when you press the button.</p>
    <button onClick={ask} disabled={busy}>{busy ? "Thinking…" : "Get AI insights"}</button>
    <p role="status">{status}</p>
    <ul>{(ai ?? localInsights(summary)).map((t) => <li key={t}>{t}</li>)}</ul>
  </>);
}

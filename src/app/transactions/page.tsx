"use client";
import { useState, type FormEvent } from "react";
import { useStore } from "@/components/Shell";
import { CATEGORIES, monthKey, type Tx } from "@/lib/finance";
const blank = (): Tx => ({ id: "", type: "expense", amount: 0, category: "Groceries", date: `${monthKey()}-${String(new Date().getDate()).padStart(2, "0")}`, note: "" });
export default function Transactions() {
  const { txs, save, money } = useStore();
  const [f, setF] = useState(blank);
  const [q, setQ] = useState(""), [type, setType] = useState(""), [cat, setCat] = useState(""), [month, setMonth] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!(f.amount > 0) || !f.date) return;
    save({ txs: f.id ? txs.map((t) => (t.id === f.id ? f : t)) : [...txs, { ...f, id: crypto.randomUUID() }] });
    setF(blank());
  };
  const opts = CATEGORIES.map((c) => <option key={c}>{c}</option>);
  const list = txs.filter((t) => (!type || t.type === type) && (!cat || t.category === cat) && t.date.startsWith(month) && t.note.toLocaleLowerCase("en").includes(q.toLocaleLowerCase("en"))).sort((a, b) => b.date.localeCompare(a.date));
  return (<>
    <h1>Transactions</h1>
    <form onSubmit={submit}>
      <label>Type <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as Tx["type"] })}><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Amount <input type="number" min="0.01" step="0.01" required value={f.amount || ""} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></label>
      <label>Category <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{opts}</select></label>
      <label>Date <input type="date" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
      <label>Note <input maxLength={80} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
      <button>{f.id ? "Save changes" : "Add transaction"}</button>
      {f.id && <button type="button" onClick={() => setF(blank())}>Cancel</button>}
    </form>
    <div className="row">
      <input aria-label="Search notes" placeholder="Search notes" value={q} onChange={(e) => setQ(e.target.value)} />
      <select aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option><option value="expense">Expense</option><option value="income">Income</option></select>
      <select aria-label="Filter by category" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{opts}</select>
      <input aria-label="Filter by month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
    </div>
    <ul>{list.map((t) => <li key={t.id}>
      <span>{t.date} {t.category} {t.note}</span><b>{t.type === "income" ? "+" : "−"}{money(t.amount)}</b>
      <span><button onClick={() => setF(t)}>Edit</button> <button onClick={() => { if (confirm("Delete this transaction?")) { save({ txs: txs.filter((x) => x.id !== t.id) }); if (f.id === t.id) setF(blank()); } }}>Delete</button></span>
    </li>)}</ul>
    {!list.length && <p>No matching transactions.</p>}
  </>);
}

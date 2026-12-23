"use client";
import { demo, useStore } from "@/components/Shell";
export default function Settings() {
  const { txs, budgets, currency, theme, save } = useStore();
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ txs, budgets, currency }, null, 2)], { type: "application/json" }));
    a.download = "spendwise.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  return (<>
    <h1>Settings</h1>
    <section><label>Currency <select value={currency} onChange={(e) => save({ currency: e.target.value })}>{["TRY", "USD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}</select></label> <p>Changes the symbol only; amounts are not converted.</p>
      <button onClick={() => save({ theme: theme === "dark" ? "light" : "dark" })}>{theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}</button></section>
    <section><h2>Data</h2><p>Your data is stored only in this browser.</p>
      <div className="row"><button onClick={download}>Export</button>
        <button onClick={() => confirm("Replace your data with demo data?") && save(demo())}>Restore demo data</button>
        <button onClick={() => confirm("Delete all transactions and budgets?") && save({ txs: [], budgets: {} })}>Delete everything</button></div></section>
  </>);
}

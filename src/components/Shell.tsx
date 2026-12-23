"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { monthKey, type Budgets, type Tx } from "@/lib/finance";

type Data = { txs: Tx[]; budgets: Budgets; currency: string; theme: "light" | "dark" };
const KEY = "spendwise:v2";
export function demo(): Data {
  const txs: Tx[] = [];
  for (let i = 0; i > -3; i--) {
    const rows: [Tx["type"], number, string, string][] = [["income", 45000, "Other", "Salary"], ["expense", 15000, "Rent", "Rent"], ["expense", 6200 - i * 400, "Groceries", "Weekly groceries"], ["expense", 1800, "Bills", "Electricity & internet"], ["expense", 2100 + i * 200, "Dining", "Eating out"]];
    rows.forEach(([type, amount, category, note], n) => txs.push({ id: `demo${i}${n}`, type, amount, category, note, date: `${monthKey(i)}-01` }));
  }
  return { txs, budgets: { Groceries: 7000, "Dining": 2500, Bills: 2500 }, currency: "TRY", theme: "light" };
}
type Store = Data & { save: (p: Partial<Data>) => void; money: (n: number) => string };
const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;
const NAV = [["dashboard", "Overview"], ["transactions", "Transactions"], ["budgets", "Budgets"], ["reports", "Reports"], ["insights", "AI insights"], ["settings", "Settings"]];

export default function Shell({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const path = usePathname();
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setData(raw ? { ...demo(), ...JSON.parse(raw) } : demo());
    } catch { setData(demo()); setError("Saved data could not be read, showing demo data."); }
  }, []);
  useEffect(() => { if (data) document.documentElement.dataset.theme = data.theme; }, [data]);
  const save = (p: Partial<Data>) => {
    const next = { ...data!, ...p };
    setData(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); setError(""); } catch { setError("Data could not be saved in this browser."); }
  };
  return (
    <div className="shell">
      <nav aria-label="Main menu">
        <strong>SpendWise AI</strong>
        {NAV.map(([href, label]) => <Link key={href} href={`/${href}`} aria-current={path === `/${href}` ? "page" : undefined}>{label}</Link>)}
      </nav>
      <main>
        {error && <p role="alert">{error}</p>}
        {data ? <Ctx.Provider value={{ ...data, save, money: (n) => new Intl.NumberFormat("en-US", { currencyDisplay: "narrowSymbol", style: "currency", currency: data.currency }).format(n) }}>{children}</Ctx.Provider> : <p>Loading…</p>}
      </main>
    </div>
  );
}

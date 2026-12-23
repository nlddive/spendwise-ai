export type Tx = { id: string; type: "income" | "expense"; amount: number; category: string; date: string; note: string };
export type Budgets = Record<string, number>;
export const CATEGORIES = ["Groceries", "Rent", "Bills", "Transport", "Dining", "Entertainment", "Health", "Other"];
export const monthKey = (offset = 0, now = new Date()) => {
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
export function summarize(txs: Tx[], month?: string) {
  let income = 0, expense = 0;
  const byCategory: Record<string, number> = {};
  for (const t of txs) {
    if (month && !t.date.startsWith(month)) continue;
    if (t.type === "income") income += t.amount;
    else { expense += t.amount; byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount; }
  }
  return { income, expense, balance: income - expense, byCategory };
}
export type Summary = ReturnType<typeof summarize> & { budgets: Budgets; previousExpense: number; currency: string };
export function localInsights(s: Summary): string[] {
  const f = (n: number) => new Intl.NumberFormat("en-US", { currencyDisplay: "narrowSymbol", style: "currency", currency: s.currency }).format(n);
  if (!s.income && !s.expense) return ["No transactions this month yet. Add one to see your summary."];
  const out = [`This month you earned ${f(s.income)} and spent ${f(s.expense)}, leaving ${f(s.balance)}.`];
  const top = Object.entries(s.byCategory).sort((a, b) => b[1] - a[1])[0];
  if (top) out.push(`Your biggest spending category is ${top[0]}: ${f(top[1])}.`);
  for (const [c, limit] of Object.entries(s.budgets)) {
    const used = s.byCategory[c] ?? 0;
    if (used > limit) out.push(`You are ${f(used - limit)} over your ${c} budget.`);
    else if (used >= limit * 0.8) out.push(`You have used ${Math.round((used / limit) * 100)}% of your ${c} budget.`);
  }
  if (s.previousExpense) out.push(`Last month's total spending was ${f(s.previousExpense)} (this month may not be over yet).`);
  return out;
}

import { expect, test } from "vitest";
import { summarize, localInsights, type Tx } from "./finance";
const txs: Tx[] = [
  { id: "1", type: "income", amount: 100, category: "Other", date: "2026-01-01", note: "" },
  { id: "2", type: "expense", amount: 40, category: "Groceries", date: "2026-01-02", note: "" },
];
test("summary and budget warning", () => {
  const s = summarize(txs, "2026-01");
  expect(s.balance).toBe(60);
  expect(localInsights({ ...s, budgets: { Groceries: 30 }, previousExpense: 0, currency: "TRY" }).join()).toContain("over your");
});

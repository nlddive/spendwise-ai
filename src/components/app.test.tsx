// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Shell from "./Shell";
import Dashboard from "@/app/dashboard/page";
import Transactions from "@/app/transactions/page";
import Budgets from "@/app/budgets/page";
import Reports from "@/app/reports/page";
import Insights from "@/app/insights/page";
import Settings from "@/app/settings/page";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllGlobals(); });
const show = (page: React.ReactNode) => render(<Shell>{page}</Shell>);

test("dashboard shows the overview", async () => {
  show(<Dashboard />);
  expect(await screen.findByRole("heading", { name: "Overview" })).toBeTruthy();
});
test("user can add a transaction", async () => {
  show(<Transactions />);
  fireEvent.change(await screen.findByLabelText("Amount"), { target: { value: "120" } });
  fireEvent.change(screen.getByLabelText("Note"), { target: { value: "Coffee test" } });
  fireEvent.click(screen.getByRole("button", { name: "Add transaction" }));
  expect(screen.getByText(/Coffee test/)).toBeTruthy();
  expect(localStorage.getItem("spendwise:v2")).toContain("Coffee test");
});
test("low budget shows a warning", async () => {
  show(<Budgets />);
  fireEvent.change(await screen.findByLabelText("limit for Groceries"), { target: { value: "1" } });
  expect(screen.getByText("Over limit")).toBeTruthy();
});
test("reports period can change", async () => {
  show(<Reports />);
  const select = (await screen.findByLabelText("Period")) as HTMLSelectElement;
  fireEvent.change(select, { target: { value: "6" } });
  expect(select.value).toBe("6");
});
test("insights survive a network failure", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  show(<Insights />);
  fireEvent.click(await screen.findByRole("button", { name: "Get AI insights" }));
  expect(await screen.findByText(/unreachable/)).toBeTruthy();
});
test("theme can be switched", async () => {
  show(<Settings />);
  fireEvent.click(await screen.findByRole("button", { name: "Switch to dark theme" }));
  expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeTruthy();
});

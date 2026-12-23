import { afterEach, expect, test, vi } from "vitest";
import { POST } from "./route";
const body = { income: 100, expense: 40, balance: 60, previousExpense: 0, byCategory: { Groceries: 40 }, budgets: {}, currency: "TRY" };
const call = async (b: unknown) => (await POST(new Request("http://x", { method: "POST", body: JSON.stringify(b) }))).json();
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
const reply = (text: string) => vi.fn().mockResolvedValue(Response.json({ candidates: [{ content: { parts: [{ text }] } }] }));

test("rejects invalid input", async () => expect((await call({})).reason).toBe("Invalid request."));
test("works without a key", async () => { vi.stubEnv("GEMINI_API_KEY", ""); expect((await call(body)).source).toBe("local"); });
test("returns AI points", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test"); vi.stubGlobal("fetch", reply('["Spend less"]'));
  expect(await call(body)).toEqual({ source: "ai", insights: ["Spend less"] });
});
test("falls back on malformed output", async () => {
  vi.stubEnv("GEMINI_API_KEY", "test"); vi.stubGlobal("fetch", reply("not json"));
  expect((await call(body)).source).toBe("local");
});

import { CATEGORIES, localInsights, type Summary } from "@/lib/finance";
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);
const record = (v: unknown) => !!v && typeof v === "object" && Object.entries(v).every(([k, n]) => CATEGORIES.includes(k) && num(n));

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || ![b.income, b.expense, b.balance, b.previousExpense].every(num) || !record(b.byCategory) || !record(b.budgets) || !["TRY", "USD", "EUR", "GBP"].includes(b.currency))
    return Response.json({ source: "local", reason: "Invalid request." }, { status: 400 });
  const s: Summary = { income: b.income, expense: b.expense, balance: b.balance, previousExpense: b.previousExpense, byCategory: b.byCategory, budgets: b.budgets, currency: b.currency };
  const fallback = (reason: string) => Response.json({ source: "local", reason, insights: localInsights(s) });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fallback("No API key yet, showing the local summary.");
  try {
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are a personal budgeting assistant. Rely only on the numbers given, do not invent forecasts or give investment advice. The month may not be over. Return 3-5 short points in English as a JSON array of strings." }] },
        contents: [{ role: "user", parts: [{ text: JSON.stringify(s) }] }],
                generationConfig: { responseMimeType: "application/json", responseSchema: { type: "ARRAY", items: { type: "STRING" } } },
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) { console.error("AI error", res.status); return fallback("The AI service returned an error, showing the local summary."); }
    const data = await res.json();
    const parts: { text?: string; thought?: boolean }[] = data.candidates?.[0]?.content?.parts ?? [];
    const parsed: unknown = JSON.parse(parts.filter((p) => !p.thought).map((p) => p.text ?? "").join(""));
    const insights = Array.isArray(parsed) ? [...new Set(parsed.filter((t): t is string => typeof t === "string" && !!t.trim()))].slice(0, 6) : [];
    return insights.length ? Response.json({ source: "ai", insights }) : fallback("The AI returned an empty answer.");
  } catch { return fallback("The AI service is unreachable, showing the local summary."); }
}

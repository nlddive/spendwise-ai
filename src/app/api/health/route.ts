export const dynamic = "force-dynamic";
export const GET = () => Response.json({ status: "ok", ai: Boolean(process.env.GEMINI_API_KEY) });

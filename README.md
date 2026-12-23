# SpendWise AI
Track income and expenses, set category budgets and get AI commentary on your month.

## Run (Node.js 20+)
    npm install && npm run dev     # http://localhost:3000
    npm test                       # tests
    npm run coverage               # tests with coverage

## Gemini API key (optional)
Create a key at https://aistudio.google.com/apikey, copy `.env.example` to `.env.local`, fill in `GEMINI_API_KEY`, restart. Without a key the app shows a local summary.

## Architecture
- `src/app/*/page.tsx`: the screens
- `src/components/Shell.tsx`: navigation and browser storage
- `src/lib/finance.ts`: totals and local insights
- `src/app/api/insights`: server-side Gemini call, keeps the key private
- `src/app/api/health`: health check

## AI integration
Only this month's totals, budgets and last month's spending are sent. The system prompt restricts the model to those numbers and forbids forecasts and investment advice. Output is requested as a JSON string array and validated; errors, timeouts and bad output fall back to the local summary. On Gemini's free tier, Google may use submitted data to improve its products.

## Prompt
> You are a personal budgeting assistant. Rely only on the numbers given, do not invent forecasts or give investment advice. The month may not be over. Return 3-5 short points in English as a JSON array of strings.

It keeps answers tied to the user's own figures and easy to validate.

## Future improvements
- Accounts and sync across devices
- Rate limiting on the AI route
- End-to-end browser tests

## Known limitations
Data stays in one browser; no accounts or currency conversion; the API route has no rate limit.

## Rollback
In Vercel, open Deployments and promote the previous working deployment.

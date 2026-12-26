# Inside Your Head

Type a thought and nine emotions tell you what they think. Static page plus one
Vercel function (`api/chat.js`) that calls Gemini.

## Run locally (Node 20.12 or newer)

1. Create a key at https://aistudio.google.com/apikey
2. Copy `.env.example` to `.env` and paste the key in
3. `npm run dev`, then open http://localhost:3000

Live Server or double-clicking `index.html` won't work: neither runs `/api/chat`.

## Deploy on Vercel

1. Project → Settings → Environment Variables → add `GEMINI_API_KEY`
2. Redeploy (new variables only apply to new deployments)

Optional: set `GEMINI_MODEL` to try a different Gemini model first.

Never put the key in a file that gets committed.

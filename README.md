# JUL-E — Jules Beaume, Press Office

One-page site (FR/EN) with JUL-E, Jules Beaume's voice press attaché: live voice call (Gemini Live API, native audio), text chat, About, Portfolio and CV.

## Run locally
1. `bun install` (or `npm install`)
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`
3. `bun run dev`, then open http://localhost:3000

## Deploy (Vercel)
Set `GEMINI_API_KEY` in Vercel > Project > Settings > Environment Variables, then redeploy.
The key stays on the server: `api/live-token.ts` gives the browser a single-use, short-lived token locked to JUL-E's model, voice and instructions; `api/chat.ts` answers the text chat.

## Where things live
- Agent knowledge and models: `api/_lib/knowledge.ts`
- All site text (FR/EN), links and portfolio list: `src/content.ts`
- CV PDF: `public/cv/Jules_Beaume_CV.pdf`
- Portfolio PDF and images: `public/portfolio/` (add an image there, then a line in `PORTFOLIO` in `src/content.ts`)

// Local development server: serves the Vite app and the same /api routes
// that Vercel runs as serverless functions in production.
import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import { POST as chatHandler } from "./api/chat.ts";
import { POST as liveTokenHandler } from "./api/live-token.ts";

const PORT = Number(process.env.PORT) || 3000;

type WebHandler = (request: Request) => Promise<Response>;

function adapt(handler: WebHandler): express.RequestHandler {
  return async (req, res) => {
    const request = new Request(`http://localhost${req.originalUrl}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(req.body ?? {}),
    });
    const response = await handler(request);
    res.status(response.status).type("application/json").send(await response.text());
  };
}

async function start() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));
  app.post("/api/live-token", adapt(liveTokenHandler));
  app.post("/api/chat", adapt(chatHandler));

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`JUL-E dev server on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start dev server:", err);
  process.exit(1);
});

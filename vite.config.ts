import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type {IncomingMessage, ServerResponse} from 'node:http';
import path from 'node:path';
import {defineConfig, loadEnv, type Plugin, type ViteDevServer} from 'vite';

// `import.meta.dirname` instead of `__dirname`: works with Vite's native
// config loader, which removes the VITE_CONFIG_NATIVE_IGNORE_WARNING warning.
const root = import.meta.dirname;

// In production, files in api/ run as Vercel Functions. During `vite` dev,
// this plugin serves the same handlers so the site works locally too.
function devApi(): Plugin {
  const routes: Record<string, string> = {
    '/api/chat': '/api/chat.ts',
    '/api/live-token': '/api/live-token.ts',
  };

  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const file = routes[url.pathname];
        if (!file) return next();
        if (req.method !== 'POST') {
          res.statusCode = 405;
          return res.end();
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const request = new Request(url, {
            method: 'POST',
            headers: {'content-type': 'application/json'},
            body: Buffer.concat(chunks),
          });
          const mod = (await server.ssrLoadModule(file)) as {
            POST: (r: Request) => Promise<Response>;
          };
          const response = await mod.POST(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          if (response.body) {
            const reader = response.body.getReader();
            for (;;) {
              const {done, value} = await reader.read();
              if (done) break;
              res.write(value);
            }
          }
          res.end();
        } catch (err) {
          console.error('[dev-api]', err);
          res.statusCode = 500;
          res.end();
        }
      });
    },
  };
}

export default defineConfig(({mode}) => {
  // Expose GEMINI_API_KEY from .env.local to the dev API handlers only
  // (never to the browser bundle: it has no VITE_ prefix).
  const env = loadEnv(mode, root, '');
  for (const key of ['GEMINI_API_KEY', 'GEMINI_LIVE_MODEL', 'GEMINI_CHAT_MODEL']) {
    if (env[key] && !process.env[key]) process.env[key] = env[key];
  }

  return {
    plugins: [react(), tailwindcss(), devApi()],
    resolve: {
      alias: {
        '@': path.resolve(root, '.'),
      },
    },
  };
});

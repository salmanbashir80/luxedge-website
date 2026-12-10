import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { configDefaults } from "vitest/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lightweight image proxy for dev — bypasses CORS/ORB on CJ CDN images.
function imgProxyPlugin(): Plugin {
  return {
    name: 'img-proxy',
    configureServer(server) {
      server.middlewares.use('/api/img-proxy', async (req, res) => {
        const url = new URL(req.url || '/', 'http://localhost');
        const target = url.searchParams.get('url');
        if (!target) { res.writeHead(400); res.end('Missing url'); return; }
        try {
          const r = await fetch(target, {
            headers: { 'User-Agent': 'Mozilla/5.0 Chrome/120', 'Accept': 'image/*,*/*' },
            redirect: 'follow',
          });
          if (!r.ok) { res.writeHead(r.status); res.end('Upstream ' + r.status); return; }
          const ct = r.headers.get('content-type') || 'image/jpeg';
          res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' });
          const buf = Buffer.from(await r.arrayBuffer());
          res.end(buf);
        } catch { res.writeHead(502); res.end('Proxy error'); }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // Production runs on Cloudflare Workers + D1 (wrangler.toml: DATA_BACKEND=d1)
  // because Supabase egress is 402-restricted. Default VITE_DATA_BACKEND to "d1"
  // during `vite build` unless explicitly overridden, while keeping Vitest and
  // dev defaults untouched.
  const buildDataBackend =
    command === "build" && !env.VITE_DATA_BACKEND
      ? { define: { "import.meta.env.VITE_DATA_BACKEND": JSON.stringify("d1") } }
      : {};
  // Dev-only: proxy /api to a deployed Vercel preview so the local admin UI
  // exercises the REAL serverless functions (auth guard, AI router, provider
  // adapters) instead of Vite serving /api as source. Gated on env vars so
  // normal dev/production builds are completely unaffected. The bypass token
  // lives in the gitignored .env, never in this file.
  const apiTarget = env.VERCEL_PREVIEW_API || "";
  const bypass = env.VERCEL_PREVIEW_BYPASS || "";
  const proxy = apiTarget
    ? {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          ...(bypass ? { headers: { "x-vercel-protection-bypass": bypass } } : {}),
        },
      }
    : undefined;

  return {
    ...buildDataBackend,
    plugins: [react(), tailwindcss(), imgProxyPlugin()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    server: {
      allowedHosts: ['.monkeycode-ai.live'],
      ...(proxy ? { proxy } : {}),
    },
    test: {
      // .claude/worktrees is a registered git worktree: a second checkout of
      // this repository whose tests the default include pattern also collected,
      // so every reported count described two trees. Spread the defaults (they
      // exclude node_modules and dist) rather than replacing them.
      exclude: [...configDefaults.exclude, '**/.claude/**'],
    },
  build: {
    // Split vendor libraries into separately cached chunks so app updates
    // do not force visitors to re-download React/router/icon code.
    rollupOptions: {
      output: {
        manualChunks: {
          // React/router stay in one cached chunk. Phosphor icons are NOT
          // force-split here: @phosphor-icons/react is sideEffects-free, so
          // tree-shaking keeps only the handful of icons the storefront uses
          // in the main bundle while the admin's dozens land in the lazy
          // AdminSection chunk — previously the whole 300KB package was
          // preloaded on every storefront page because App.tsx used 1 icon.
          react: ["react", "react-dom", "react-router-dom"],
          storefrontIcons: ["@untitledui/icons"],
        },
      },
    },
  },
  };
});

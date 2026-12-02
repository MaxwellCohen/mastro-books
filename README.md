# Mastro Books

Goodreads catalog demo ported to **Mastro** (`@mastrojs/mastro` 0.9), a no-build-step TypeScript web framework. Pages are `html` tagged templates rendered on the server; Node runs the `.ts` files directly (type stripping). All state lives in URL query params (`search, page, year, rating, pages, language, list, delay`); navigation is full-document (MPA). Only the theme toggle, mobile sidebar, sliders/filters and search box ship JS (`routes/app.client.ts`). Styles are Tailwind v4 built with the Tailwind CLI into `routes/styles.css`.

## Env

Copy `.env.example` to `.env`:

- `POSTGRES_URL` – Neon Postgres URL. When empty, the built-in preview catalog is served.
- `API_DELAY_MS` – optional artificial server latency.

## Commands

- `pnpm dev` – build the CSS, then run the Node server with `--watch-path .` (open `http://localhost:3000`; `localhost` is Mastro's dev mode and serves `routes/` directly)
- `pnpm build` – Tailwind CSS + `mastro write-file-routes` + `mastro generate --only-pregenerate` (writes `generated/`: the static assets hosts serve)
- `pnpm start` – run the Node server (`PORT`, default 3000; loads `.env`). Use `http://127.0.0.1:3000` to get production behaviour (serves `generated/`); run `pnpm build` first
- `pnpm check` – `tsc`
- `pnpm deploy:cloudflare` – build and `wrangler deploy`

## Deployment

| Host | URL | Entry |
| --- | --- | --- |
| Vercel | https://mastro-books.vercel.app | `api/index.ts` + `vercel.json` |
| Netlify | https://mastro-books.netlify.app | `netlify/functions/server.mts` + `netlify.toml` |
| Cloudflare Workers | https://mastro-books.to-email-max.workers.dev | `worker.ts` + `wrangler.jsonc` |

- All three share `app.ts` (the Mastro app with a static route list) and serve `generated/` as static assets; everything else goes to the function.
- `POSTGRES_URL` is set on every host (Vercel and Netlify environment variable, Cloudflare secret). Without it the app serves the preview catalog.
- Node: `server.ts` uses `createFileRouterApp()` with `srvx`.

### `optimized` branch

| Host | URL |
| --- | --- |
| Vercel | https://mastro-books-optimized.vercel.app |
| Netlify | https://mastro-books-max-optimized.netlify.app |
| Cloudflare Workers | https://mastro-books-optimized.to-email-max.workers.dev |

See `OPTIMIZATIONS.md`. On this branch `pnpm check` runs `pnpm build` first (the serverless entry imports the generated `generatedAssets.json`), and the Workers config needs a real KV namespace id for `CATALOG_CACHE` before deploying.

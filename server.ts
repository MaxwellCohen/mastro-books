import { Mastro, type Middleware } from "@mastrojs/mastro";
import { fingerprintAssets, logger, staticFiles, tsToJs } from "@mastrojs/mastro/server";
import { FastResponse, serve } from "srvx";
import { notFound } from "./middleware/notFound.ts";
import { routes } from "./routes.ts";

// Fingerprinted files never change: let browsers cache them for a year.
const immutableAssets: Middleware = async (req, ctx) => {
  const res = await ctx.fetchNext(req);
  if (res.ok && new URL(req.url).pathname.startsWith("/_assets/") && !res.headers.has("Cache-Control")) {
    const headers = new Headers(res.headers);
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    return new Response(res.body, { status: res.status, headers });
  }
  return res;
};

// createFileRouterApp() with `immutableAssets` in front of staticFiles (which answers /_assets/* itself).
export const app = new Mastro({ routes })
  .use(logger)
  .use(immutableAssets)
  .use(fingerprintAssets)
  .use(tsToJs)
  .use(staticFiles)
  .use(notFound);

if (import.meta.main) {
  globalThis.Response = FastResponse; // see https://srvx.h3.dev/guide/node
  serve({ fetch: app.createHandler() });
}

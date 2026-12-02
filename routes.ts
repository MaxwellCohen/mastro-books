import { loadRoutes } from "@mastrojs/mastro/file-routes";
import * as bookPage from "./routes/[id].server.ts";
import * as home from "./routes/index.server.ts";

// Static route list (instead of the dynamic imports in `.routes.ts`) so every bundler/tracer
// includes the route modules on Cloudflare, Vercel and Netlify.
const modules: Record<string, Record<string, unknown>> = {
  "routes/index.server.ts": home,
  "routes/[id].server.ts": bookPage,
};

export const routes = loadRoutes(
  [
    { name: "routes/index.server.ts", pathname: "/" },
    { name: "routes/[id].server.ts", pathname: "/:id{}" },
  ],
  async (name) => modules[name]!,
);


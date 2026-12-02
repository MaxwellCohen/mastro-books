import { Mastro } from "@mastrojs/mastro";
import { loadRoutes } from "@mastrojs/mastro/file-routes";
import { notFound } from "./middleware/notFound.ts";
import * as bookPage from "./routes/[id].server.ts";
import * as home from "./routes/index.server.ts";

// Serverless entry shared by Cloudflare, Vercel and Netlify. Static imports (instead of the
// dynamic ones in `.routes.ts`) make sure every bundler/tracer includes the route modules.
// Static files come from the host (`generated/`), so no static-file middleware is registered.
const modules: Record<string, Record<string, unknown>> = {
  "routes/index.server.ts": home,
  "routes/[id].server.ts": bookPage,
};

const routes = loadRoutes(
  [
    { name: "routes/index.server.ts", pathname: "/" },
    { name: "routes/[id].server.ts", pathname: "/:id{}" },
  ],
  async (name) => modules[name]!,
);

export const app = new Mastro({ routes }).use(notFound);
export const fetch = app.createHandler();

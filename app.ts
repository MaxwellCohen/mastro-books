import { Mastro } from "@mastrojs/mastro";
import assets from "./generatedAssets.json" with { type: "json" };
import { notFound } from "./middleware/notFound.ts";
import { routes } from "./routes.ts";

// `asset()` reads the fingerprint map from here; Node loads generatedAssets.json from disk instead.
(globalThis as { _mastroAssets?: Record<string, string> })._mastroAssets = assets;

// Serverless entry shared by Cloudflare, Vercel and Netlify. Static files come from the host
// (`generated/`), so no static-file middleware is registered.
export const app = new Mastro({ routes }).use(notFound);
export const fetch = app.createHandler();

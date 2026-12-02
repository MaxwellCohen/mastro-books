import { createFileRouterApp } from "@mastrojs/mastro/server";
import { FastResponse, serve } from "srvx";
import { notFound } from "./middleware/notFound.ts";

export const app = createFileRouterApp().use(notFound);

if (import.meta.main) {
  globalThis.Response = FastResponse; // see https://srvx.h3.dev/guide/node
  serve({ fetch: app.createHandler() });
}

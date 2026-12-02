import { htmlToResponse, type Middleware } from "@mastrojs/mastro";
import { Layout } from "../components/Layout.ts";
import { NotFoundState } from "../components/ui.ts";
import { searchParamsOf } from "../lib/request.ts";

export const notFound: Middleware = async (req, ctx) => {
  const res = await ctx.fetchNext(req);
  if (res.status !== 404) return res;
  return htmlToResponse(
    Layout({
      title: "Page not found · Mastro Books",
      searchParams: searchParamsOf(new URL(req.url)),
      children: NotFoundState(),
    }),
    404,
  );
};

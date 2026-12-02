import { html, htmlToResponse, type Handler } from "@mastrojs/mastro";
import { BookDetail } from "../components/book.ts";
import { Layout } from "../components/Layout.ts";
import { Icon } from "../components/ui.ts";
import { hostDocumentCacheControl } from "../lib/catalog-cache.server.ts";
import { loadBook } from "../lib/catalog.server.ts";
import { searchParamsOf } from "../lib/request.ts";
import { buildHref } from "../lib/url-state.ts";

export const GET: Handler = async (req, ctx) => {
  const searchParams = searchParamsOf(new URL(req.url));
  const book = await loadBook(ctx.params.id ?? "", searchParams);
  // Not found: the notFound middleware swaps this 404 for the styled page.
  if (!book) return new Response("404 Not Found", { status: 404 });

  return htmlToResponse(
    Layout({
      title: `${book.title} · Mastro Books`,
      searchParams,
      children: html`<div class="flex flex-1 flex-col px-4 py-5 sm:px-6">
  <a class="text-muted hover:bg-card dark:hover:bg-card-dark mb-6 -ml-1.5 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:text-black dark:hover:text-white" href=${buildHref(searchParams)}>
    ${Icon({ name: "arrow-left", class: "size-4" })}
    Back to books
  </a>
  ${BookDetail({ book })}
</div>`,
    }),
    200,
    { "Cache-Control": hostDocumentCacheControl() },
  );
};

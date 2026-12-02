import { html, htmlToResponse, type Handler } from "@mastrojs/mastro";
import { BookGrid, BookGridSkeleton, BookPagination, BookPaginationSkeleton } from "../components/book.ts";
import { Layout } from "../components/Layout.ts";
import { Streamed } from "../components/stream.ts";
import { ErrorState } from "../components/ui.ts";
import { hostDocumentCacheControl } from "../lib/catalog-cache.server.ts";
import { loadBooksCount, loadBooksPage } from "../lib/catalog.server.ts";
import { buttonClasses } from "../lib/ui.ts";
import { searchParamsOf } from "../lib/request.ts";

export const GET: Handler = (req) => {
  const url = new URL(req.url);
  const searchParams = searchParamsOf(url);
  // Start both queries, but don't await them: the shell flushes now, and each region streams
  // in (in document order) when its query finishes.
  const books = loadBooksPage(searchParams);
  const count = loadBooksCount(searchParams);
  const retry = html`<a class=${buttonClasses({ class: "mt-1", size: "sm", variant: "secondary" })} href=${url.pathname + url.search}>Try again</a>`;

  return htmlToResponse(
    Layout({
      title: "Books · Mastro Books",
      searchParams,
      children: html`<div class="flex min-h-0 flex-1 flex-col">
  <div class="flex-1 px-4 py-5 transition-opacity duration-200 ease-out group-has-[[data-filtering]]:opacity-60 sm:px-6">
    ${Streamed(
      "grid",
      BookGridSkeleton(),
      books.then(
        (rows) => BookGrid({ books: rows, searchParams }),
        (error) => ErrorState({ title: "Can't load books", body: errorMessage(error), children: retry }),
      ),
    )}
  </div>
  <footer class="border-divider dark:border-divider-dark mt-auto border-t px-4 py-3 sm:px-6">
    ${Streamed(
      "count",
      BookPaginationSkeleton(),
      count.then(
        (total) => BookPagination({ searchParams, totalResults: total }),
        () => html`<span class="text-muted text-xs">Pagination unavailable</span>`,
      ),
    )}
  </footer>
</div>`,
    }),
    200,
    { "Cache-Control": hostDocumentCacheControl() },
  );
};

const errorMessage = (reason: unknown) => (reason instanceof Error ? reason.message : String(reason));

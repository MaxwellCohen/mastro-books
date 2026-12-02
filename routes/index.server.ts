import { html, htmlToResponse, type Handler } from "@mastrojs/mastro";
import { BookGrid, BookPagination } from "../components/book.ts";
import { Layout } from "../components/Layout.ts";
import { ErrorState } from "../components/ui.ts";
import { loadBooksCount, loadBooksPage } from "../lib/catalog.server.ts";
import { buttonClasses } from "../lib/ui.ts";
import { searchParamsOf } from "../lib/request.ts";

export const GET: Handler = async (req) => {
  const url = new URL(req.url);
  const searchParams = searchParamsOf(url);
  const [books, count] = await Promise.allSettled([
    loadBooksPage(searchParams),
    loadBooksCount(searchParams),
  ]);
  const retry = html`<a class=${buttonClasses({ class: "mt-1", size: "sm", variant: "secondary" })} href=${url.pathname + url.search}>Try again</a>`;

  return htmlToResponse(
    Layout({
      title: "Books · Mastro Books",
      searchParams,
      children: html`<div class="flex min-h-0 flex-1 flex-col">
  <div class="flex-1 px-4 py-5 transition-opacity duration-200 ease-out group-has-[[data-filtering]]:opacity-60 sm:px-6">
    ${books.status === "fulfilled"
      ? BookGrid({ books: books.value, searchParams })
      : ErrorState({ title: "Can't load books", body: errorMessage(books.reason), children: retry })}
  </div>
  <footer class="border-divider dark:border-divider-dark mt-auto border-t px-4 py-3 sm:px-6">
    ${count.status === "fulfilled"
      ? BookPagination({ searchParams, totalResults: count.value })
      : html`<span class="text-muted text-xs">Pagination unavailable</span>`}
  </footer>
</div>`,
    }),
  );
};

const errorMessage = (reason: unknown) => (reason instanceof Error ? reason.message : String(reason));

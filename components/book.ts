import { html, type Html } from "@mastrojs/mastro";
import {
  EMPTY_IMAGE_URL,
  getLargeBookImageUrl,
  ITEMS_PER_PAGE,
  PRIORITY_COVER_COUNT,
} from "../features/book/book-constants.ts";
import type { BookDetails, BookSummary } from "../features/book/book-types.ts";
import { formatCount, getLanguageLabel } from "../features/book/book-utils.ts";
import { thumbhashUrl } from "../features/book/thumbhash.ts";
import { stepClass } from "../lib/ui.ts";
import { buildHref, getCurrentPage, getTotalPages, withPage, type SearchParams } from "../lib/url-state.ts";
import { cn } from "../lib/utils.ts";
import { EmptyState, Icon, Skeleton, StarRating } from "./ui.ts";

const GRID_SIZES =
  "(min-width: 1280px) 14vw, (min-width: 1024px) 16vw, (min-width: 768px) 20vw, (min-width: 640px) 25vw, 33vw";
const DETAIL_SIZES = "(min-width: 768px) 18rem, 60vw";

export const BookCover = (props: {
  title: string;
  src: string | null;
  thumbhash: string | null;
  sizes: string;
  class?: string;
  priority?: boolean;
}) => {
  const placeholder = thumbhashUrl(props.thumbhash);
  return html`<div class=${cn("bg-card dark:bg-card-dark relative aspect-[2/3] w-full overflow-hidden rounded-md", props.class)}>
  <img alt=${props.title} class="absolute inset-0 h-full w-full object-cover" decoding="async" ${props.priority ? html`fetchpriority="high"` : ""} loading=${props.priority ? "eager" : "lazy"} sizes=${props.sizes} src=${getLargeBookImageUrl(props.src ?? EMPTY_IMAGE_URL)} ${placeholder ? html`style=${`background-image: url(${placeholder}); background-size: cover;`}` : ""} onerror="this.hidden=true;this.nextElementSibling.hidden=false">
  <div aria-label=${`Cover unavailable for ${props.title}`} class="text-muted absolute inset-0 flex items-center justify-center p-3 text-center text-sm" hidden role="img">
    Cover unavailable
  </div>
</div>`;
};

export const BookCoverSkeleton = (props: { class?: string } = {}) =>
  Skeleton({ class: cn("skeleton-subtle aspect-[2/3] w-full rounded-md", props.class) });

export const BookCard = (props: { book: BookSummary; priority: boolean; searchParams: SearchParams }) => {
  const back = buildHref(props.searchParams);
  const href = back === "/" ? `/${props.book.id}` : `/${props.book.id}?${back.slice(2)}`;
  return html`<a class="focus-visible:ring-action focus-visible:ring-offset-surface dark:focus-visible:ring-offset-surface-dark group relative block rounded-md transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none" href=${href}>
  ${BookCover({
    class: "group-hover:shadow-soft transition-shadow",
    priority: props.priority,
    sizes: GRID_SIZES,
    src: props.book.image_url,
    thumbhash: props.book.thumbhash,
    title: props.book.title,
  })}
  <span class="sr-only">${props.book.title}</span>
</a>`;
};

export const BookGrid = (props: { books: BookSummary[]; searchParams: SearchParams }) =>
  props.books.length > 0
    ? html`<div class="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
  ${props.books.map((book, index) => BookCard({ book, priority: index < PRIORITY_COVER_COUNT, searchParams: props.searchParams }))}
</div>`
    : EmptyState({
        body: "Nothing matched these filters. Try widening the year range or clearing the search.",
        title: "No books found",
      });

export const BookGridSkeleton = (props: { count?: number } = {}) =>
  html`<div aria-hidden="true" class="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
  ${Array.from({ length: props.count ?? ITEMS_PER_PAGE }, () => BookCoverSkeleton())}
</div>`;

const disabledStep = (label: string, icon: "chevron-left" | "chevron-right") =>
  html`<span aria-disabled="true" class=${cn(stepClass, "pointer-events-none opacity-40")}>${label === "Previous" ? Icon({ name: icon, class: "size-4" }) : ""}${label}${label === "Next" ? Icon({ name: icon, class: "size-4" }) : ""}</span>`;

export const BookPagination = (props: { searchParams: SearchParams; totalResults: number }) => {
  const totalPages = getTotalPages(props.totalResults);
  const currentPage = getCurrentPage(props.searchParams, totalPages);
  return html`<nav aria-label="Pagination" class="flex items-center justify-between gap-4">
  ${currentPage > 1
    ? html`<a aria-label="Previous page" class=${stepClass} href=${buildHref(withPage(props.searchParams, currentPage - 1))}>${Icon({ name: "chevron-left", class: "size-4" })}Previous</a>`
    : disabledStep("Previous", "chevron-left")}
  <p class="text-muted flex items-center gap-2 text-xs tabular-nums sm:text-sm">
    <span class="hidden sm:inline">
      <span class="font-medium text-black dark:text-white">${props.totalResults.toLocaleString("en-US")}</span>
      ${" "}books
    </span>
    <span aria-hidden="true" class="bg-divider dark:bg-divider-dark hidden h-3 w-px sm:block"></span>
    <span>Page ${currentPage.toLocaleString("en-US")} of ${totalPages.toLocaleString("en-US")}</span>
  </p>
  ${currentPage < totalPages
    ? html`<a aria-label="Next page" class=${stepClass} href=${buildHref(withPage(props.searchParams, currentPage + 1))}>Next${Icon({ name: "chevron-right", class: "size-4" })}</a>`
    : disabledStep("Next", "chevron-right")}
</nav>`;
};

export const BookPaginationSkeleton = () =>
  html`<div aria-hidden="true" class="flex items-center justify-between gap-4">
  ${disabledStep("Previous", "chevron-left")}
  <div class="flex items-center gap-2">
    ${Skeleton({ class: "skeleton-subtle hidden h-4 w-20 sm:block" })}
    <span class="bg-divider dark:bg-divider-dark hidden h-3 w-px sm:block"></span>
    ${Skeleton({ class: "skeleton-subtle h-4 w-20" })}
  </div>
  ${disabledStep("Next", "chevron-right")}
</div>`;

const BookDetailItem = (props: { icon: string; label: string; children: Html }) =>
  html`<div class="flex items-start gap-3">
  <span class="text-muted mt-0.5 shrink-0">${Icon({ name: props.icon, class: "size-4" })}</span>
  <div class="min-w-0">
    <dt class="text-muted text-xs font-semibold tracking-wide uppercase">${props.label}</dt>
    <dd class="mt-0.5 truncate text-sm">${props.children}</dd>
  </div>
</div>`;

export const BookDetail = (props: { book: BookDetails }) => {
  const book = props.book;
  const rating = Number(book.average_rating);
  const hasRating = book.average_rating !== null && !Number.isNaN(rating);
  return html`<article class="flex flex-col gap-8 md:flex-row md:gap-10">
  <div class="mx-auto w-40 shrink-0 sm:w-48 md:mx-0 md:w-72">
    ${BookCover({
      class: "shadow-soft ring-divider/70 dark:ring-divider-dark/70 ring-1",
      priority: true,
      sizes: DETAIL_SIZES,
      src: book.image_url,
      thumbhash: book.thumbhash,
      title: book.title,
    })}
  </div>

  <div class="min-w-0 flex-1">
    <h1>${book.title}</h1>
    ${book.authors.length > 0 ? html`<p class="text-muted mt-2 text-base sm:text-lg">${book.authors.join(", ")}</p>` : ""}
    ${hasRating
      ? html`<div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
      ${StarRating({ rating })}
      <span class="text-sm font-semibold tabular-nums">${rating.toFixed(1)}</span>
      ${book.ratings_count ? html`<span class="text-muted text-sm tabular-nums">${formatCount(book.ratings_count)} ratings</span>` : ""}
    </div>`
      : ""}
    ${book.description ? html`<p class="text-muted mt-6 max-w-prose text-sm leading-7">${book.description}</p>` : ""}

    <dl class="border-divider dark:border-divider-dark mt-8 grid grid-cols-1 gap-x-8 gap-y-4 border-t pt-6 sm:grid-cols-2">
      ${BookDetailItem({ icon: "book-open", label: "Pages", children: book.num_pages ? book.num_pages.toLocaleString("en-US") : "Unknown" })}
      ${BookDetailItem({ icon: "globe", label: "Language", children: getLanguageLabel(book.language_code) })}
      ${BookDetailItem({ icon: "calendar-days", label: "Published", children: book.publication_year ?? "Unknown" })}
      ${BookDetailItem({ icon: "building-2", label: "Publisher", children: book.publisher ?? "Unknown" })}
      ${BookDetailItem({ icon: "hash", label: "ISBN", children: html`<span class="font-mono text-xs">${book.isbn ?? "None"}</span>` })}
    </dl>
  </div>
</article>`;
};

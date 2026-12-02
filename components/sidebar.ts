import { html } from "@mastrojs/mastro";
import { buttonClasses, fieldClass } from "../lib/ui.ts";
import { buildHref, type SearchParams } from "../lib/url-state.ts";
import { cn } from "../lib/utils.ts";
import { ApiDelay, BookFilters } from "./filters.ts";
import { BookMark, GithubIcon, Icon, Spinner } from "./ui.ts";

const THEMES = [
  { theme: "light", label: "Light mode", icon: "sun" },
  { theme: "dark", label: "Dark mode", icon: "moon" },
  { theme: "system", label: "System theme", icon: "monitor" },
];

// Server renders "system" as the active option; routes/app.client.ts swaps in the stored choice.
export const ThemeToggle = (props: { variant?: "inline" | "pill" }) =>
  html`<div class=${props.variant === "inline"
    ? "inline-flex items-center gap-0.5"
    : "border-divider dark:border-divider-dark inline-flex items-center rounded-full border p-0.5"} data-theme-toggle>
  ${THEMES.map((option) =>
    html`<button aria-label=${option.label} aria-pressed=${option.theme === "system" ? "true" : "false"} class=${cn(
      "rounded-full p-1.5 transition-colors",
      option.theme === "system"
        ? "bg-card dark:bg-card-dark text-black dark:text-white"
        : "text-muted hover:text-black dark:hover:text-white",
    )} data-theme=${option.theme} type="button">${Icon({ name: option.icon, class: "size-4" })}</button>`,
  )}
</div>`;

export const CatalogSize = () =>
  html`<div>
  <p class="text-2xl font-semibold tracking-tight tabular-nums">2M+</p>
  <p class="text-muted mt-1 text-xs leading-5">books from Goodreads. Built on Mastro.</p>
</div>`;

export const BookSidebar = (props: { idPrefix: string; mobile?: boolean; searchParams: SearchParams }) =>
  html`<div class="flex items-center justify-between gap-2">
  <a aria-label="Mastro Books home" class="inline-flex items-center gap-2 text-base font-semibold tracking-tight" href=${buildHref({ delay: props.searchParams.delay })}>
    ${BookMark({ class: "text-action size-5" })}
    Mastro Books
  </a>
</div>
<div class="border-divider dark:border-divider-dark mt-6 border-b pb-5">
  ${CatalogSize()}
</div>
<div class="mt-5 mb-4">
  ${ApiDelay({ idPrefix: props.idPrefix, searchParams: props.searchParams })}
</div>
<p class="text-muted mb-4 text-xs font-semibold tracking-wide uppercase">Filters</p>
${BookFilters({ idPrefix: props.idPrefix, searchParams: props.searchParams })}
${props.mobile
  ? ""
  : html`<div class="border-divider dark:border-divider-dark mt-4 flex items-center justify-between gap-2 border-t pt-4">
  ${ThemeToggle({ variant: "inline" })}
  <a aria-label="View source on GitHub" class="text-muted rounded-full p-1.5 transition-colors hover:text-black dark:hover:text-white" href="https://github.com/MaxwellCohen/mastro-books" rel="noopener noreferrer" target="_blank">
    ${GithubIcon({ class: "size-4" })}
  </a>
</div>`}`;

// The trigger sits in the sticky (backdrop-blurred) header, so the drawer is a native
// modal <dialog>: it renders in the top layer and escapes the header's containing block.
export const MobileSidebar = (props: { searchParams: SearchParams }) =>
  html`<button aria-label="Open filters" class=${buttonClasses({ class: "md:hidden", size: "icon", variant: "ghost" })} data-open-filters type="button">${Icon({ name: "sliders-horizontal", class: "size-4" })}</button>
<dialog aria-label="Book filters" class="border-divider bg-surface dark:border-divider-dark dark:bg-surface-dark fixed inset-y-0 left-0 z-50 m-0 hidden h-dvh max-h-none w-[min(20rem,calc(100vw-3rem))] max-w-full touch-pan-y flex-col overflow-x-hidden border-r pt-[max(1rem,env(safe-area-inset-top))] pr-4 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-black shadow-2xl outline-none backdrop:bg-black/45 backdrop:backdrop-blur-[2px] open:flex md:hidden! dark:text-white" data-filters-dialog>
  <button aria-label="Close filters" class="text-muted hover:bg-card focus-visible:ring-accent dark:hover:bg-card-dark absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 grid size-9 place-items-center rounded-md hover:text-black focus-visible:ring-2 focus-visible:outline-none dark:hover:text-white" data-close-filters type="button">${Icon({ name: "x", class: "size-5" })}</button>
  ${BookSidebar({ idPrefix: "mobile", mobile: true, searchParams: props.searchParams })}
</dialog>`;

export const BookSearch = (props: { searchParams: SearchParams }) => {
  // Keep every other filter in the submitted URL (page resets, like the reference).
  const kept = Object.entries(props.searchParams).filter(([key, value]) => key !== "search" && key !== "page" && Boolean(value)) as [string, string][];
  return html`<form action="/" class="relative flex-1" method="get" role="search" data-search-form>
  <label class="sr-only" for="book-search">Search books</label>
  <span aria-hidden="true" class="text-muted pointer-events-none absolute top-1/2 left-3.5 flex size-4 -translate-y-1/2 items-center justify-center">
    <span data-search-icon>${Icon({ name: "search", class: "size-4" })}</span>
    <span data-search-spinner hidden>${Spinner({ class: "size-4" })}</span>
  </span>
  ${kept.map(([name, value]) => html`<input name=${name} type="hidden" value=${value}>`)}
  <input class=${cn(fieldClass, "peer h-11 rounded-lg py-2 pr-10 pl-10 text-base sm:text-sm")} id="book-search" name="search" placeholder="Search books…" type="search" value=${props.searchParams.search ?? ""}>
  <button aria-label="Clear search" class="text-muted hover:bg-card focus-visible:ring-accent/40 dark:hover:bg-card-dark absolute top-1/2 right-1.5 inline-flex size-8 shrink-0 -translate-y-1/2 items-center justify-center rounded-md transition-colors hover:text-black focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 peer-placeholder-shown:hidden dark:hover:text-white" data-clear-search type="button">${Icon({ name: "x", class: "size-4" })}</button>
</form>`;
};

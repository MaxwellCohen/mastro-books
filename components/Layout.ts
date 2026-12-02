import { asset, html, unsafeInnerHtml, type Html } from "@mastrojs/mastro";
import { inlineCss } from "../lib/inline-css.generated.ts";
import type { SearchParams } from "../lib/url-state.ts";
import { fontFaceCss, preloadFontHref } from "./fonts.ts";
import { BookSearch, BookSidebar, MobileSidebar } from "./sidebar.ts";

const DESCRIPTION =
  "Browse two million Goodreads books with Mastro, streaming search, and URL-driven filters.";

// Applies the stored theme before first paint (no flash).
// Prefetch same-origin pages on hover/pointer-down (Chromium; ignored elsewhere).
const SPECULATION_RULES = JSON.stringify({
  prefetch: [{ where: { href_matches: "/*" }, eagerness: "moderate" }],
});

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((t==="system"||!t)&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export const Layout = (props: { title?: string; searchParams: SearchParams; children: Html }) =>
  html`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${props.title ?? "Mastro Books"}</title>
    <meta name="description" content=${DESCRIPTION}>
    <meta name="theme-color" content="#fafafa" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)">
    <meta property="og:description" content=${DESCRIPTION}>
    <meta property="og:site_name" content="Mastro Books">
    <meta property="og:title" content="Mastro Books">
    <meta property="og:type" content="website">
    <link rel="icon" href="/icon.svg" type="image/svg+xml">
    <link rel="preload" as="font" type="font/woff2" href=${preloadFontHref()} crossorigin="anonymous">
    <style>${unsafeInnerHtml(fontFaceCss() + inlineCss)}</style>
    <script>${unsafeInnerHtml(THEME_SCRIPT)}</script>
    <script type="module" src=${asset("app.client.js")}></script>
    <script type="speculationrules">${unsafeInnerHtml(SPECULATION_RULES)}</script>
  </head>
  <body class="bg-surface text-black antialiased dark:bg-surface-dark dark:text-white">
    <div class="group flex min-h-dvh">
      <aside class="border-divider bg-surface dark:border-divider-dark dark:bg-surface-dark sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r px-5 py-5 md:flex">
        ${BookSidebar({ idPrefix: "desktop", searchParams: props.searchParams })}
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header class="border-divider bg-surface/80 dark:border-divider-dark dark:bg-surface-dark/80 sticky top-0 z-20 flex items-center gap-2 border-b px-4 py-3 backdrop-blur-md backdrop-saturate-150 sm:gap-3 sm:px-6">
          ${MobileSidebar({ searchParams: props.searchParams })}
          ${BookSearch({ searchParams: props.searchParams })}
        </header>

        <main class="flex min-w-0 flex-1 flex-col">
          ${props.children}
        </main>
      </div>
    </div>
  </body>
</html>`;

import { html, unsafeInnerHtml, type Html } from "@mastrojs/mastro";
import { buttonClasses } from "../lib/ui.ts";
import { cn } from "../lib/utils.ts";

// Hand-written inline SVG icons (stroke style). Paths are static, trusted strings.
const ICONS: Record<string, string> = {
  "alert-triangle": `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" />`,
  "arrow-left": `<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />`,
  "book-open": `<path d="M12 7v14" /><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />`,
  "building-2": `<path d="M10 12h4" /><path d="M10 8h4" /><path d="M14 21v-3a2 2 0 0 0-4 0v3" /><path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" /><path d="M6 21V5a2 2 0 0 1 2-2h3v7H6Z" />`,
  "calendar-days": `<path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" />`,
  "chevron-down": `<path d="m6 9 6 6 6-6" />`,
  "chevron-left": `<path d="m15 18-6-6 6-6" />`,
  "chevron-right": `<path d="m9 18 6-6-6-6" />`,
  globe: `<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />`,
  hash: `<path d="M4 9h16" /><path d="M4 15h16" /><path d="M10 3 8 21" /><path d="M16 3l-2 18" />`,
  monitor: `<rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" />`,
  moon: `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />`,
  search: `<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />`,
  "sliders-horizontal": `<path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12H3" /><path d="M21 5h-7" /><path d="M21 19h-5" /><path d="M8 10v4" />`,
  sun: `<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />`,
  x: `<path d="M18 6 6 18" /><path d="m6 6 12 12" />`,
};

export const Icon = (props: { name: string; class?: string }) =>
  html`<svg aria-hidden="true" class=${props.class || "size-4"} fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">${unsafeInnerHtml(ICONS[props.name] ?? "")}</svg>`;

export const BookMark = (props: { animated?: boolean; class?: string }) =>
  html`<svg aria-hidden="true" class=${props.class || "size-6"} fill="none" viewBox="0 0 24 24"><g class=${props.animated ? "book-mark-enter" : ""} stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="M12 6.5C10.4 5.2 8.4 4.5 6 4.5H3.5v13H6c2.4 0 4.4.7 6 2" /><path d="M12 6.5c1.6-1.3 3.6-2 6-2h2.5v13H18c-2.4 0-4.4.7-6 2" /><path d="M12 6.5v15" /></g></svg>`;

export const GithubIcon = (props: { class?: string }) =>
  html`<svg aria-hidden="true" class=${props.class || ""} fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" /></svg>`;

export const Spinner = (props: { class?: string }) =>
  html`<svg aria-hidden="true" class=${cn("size-4 shrink-0 animate-spin", props.class)} fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" /><path class="opacity-90" d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-linecap="round" stroke-width="3" /></svg>`;

export const StarIcon = (props: { class?: string }) =>
  html`<svg aria-hidden="true" class=${cn("size-4", props.class)} fill="currentColor" stroke="none" viewBox="0 0 24 24"><path d="M12 2.5 14.9 8.7l6.8.6-5.2 4.6 1.6 6.6L12 17.3 5.9 20.5l1.6-6.6-5.2-4.6 6.8-.6z" /></svg>`;

export const StarRating = (props: { class?: string; rating: number }) => {
  const rounded = Math.round(props.rating * 2) / 2;
  return html`<span aria-label=${`Rated ${props.rating.toFixed(1)} out of 5`} class=${cn("inline-flex items-center gap-0.5", props.class)} role="img">${[0, 1, 2, 3, 4].map((index) =>
    StarIcon({ class: index + 1 <= rounded || index + 0.5 === rounded ? "text-warning fill-current" : "text-divider dark:text-divider-dark fill-current" }),
  )}</span>`;
};

export const Skeleton = (props: { class?: string }) =>
  html`<div aria-hidden="true" class=${cn("skeleton-animation", props.class)}></div>`;

export const EmptyState = (props: { title: string; body?: string; children?: Html }) =>
  html`<div class="grid flex-1 place-items-center px-6 py-20 text-center">
  <div class="flex max-w-sm flex-col items-center gap-3">
    ${BookMark({ animated: true, class: "mb-1 size-10" })}
    <p class="text-sm font-medium">${props.title}</p>
    ${props.body ? html`<p class="text-muted text-sm leading-6">${props.body}</p>` : ""}
    ${props.children ?? ""}
  </div>
</div>`;

export const ErrorState = (props: { title?: string; body?: string; compact?: boolean; children?: Html }) => {
  const title = props.title ?? "Something went wrong";
  return props.compact
    ? html`<div class="flex flex-col items-center gap-2 px-4 py-6 text-center">
  ${Icon({ name: "alert-triangle", class: "text-danger size-4" })}
  <p class="text-muted text-xs">${title}</p>
  ${props.body ? html`<p class="text-muted text-xs leading-5">${props.body}</p>` : ""}
  ${props.children ?? ""}
</div>`
    : html`<div class="grid flex-1 place-items-center px-6 py-20 text-center">
  <div class="flex max-w-sm flex-col items-center gap-3">
    ${Icon({ name: "alert-triangle", class: "text-danger size-6" })}
    <p class="text-sm font-medium text-black dark:text-white">${title}</p>
    ${props.body ? html`<p class="text-muted text-sm leading-6">${props.body}</p>` : ""}
    ${props.children ?? ""}
  </div>
</div>`;
};

export const NotFoundState = () =>
  EmptyState({
    title: "Page not found",
    body: "That page isn't in the catalog.",
    children: html`<a class=${buttonClasses({ class: "mt-1", variant: "secondary" })} href="/">Back to the shelf</a>`,
  });

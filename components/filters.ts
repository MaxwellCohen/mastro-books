import { html } from "@mastrojs/mastro";
import {
  LANGUAGES,
  LISTS,
  MAX_PAGES,
  MAX_RATING,
  MAX_YEAR,
  MIN_PAGES,
  MIN_RATING,
  MIN_YEAR,
  PAGE_FILTER_VALUES,
  RATING_FILTER_VALUES,
  YEAR_FILTER_VALUES,
} from "../features/book/book-constants.ts";
import { buttonClasses, labelClass } from "../lib/ui.ts";
import { API_DELAY_VALUES, buildHref, formatApiDelay, getApiDelayMs, type SearchParams } from "../lib/url-state.ts";
import { Icon } from "./ui.ts";

function closestIndex(values: readonly number[], value: number) {
  const exact = values.indexOf(value);
  if (exact >= 0) return exact;
  let closest = 0;
  let distance = Number.POSITIVE_INFINITY;
  values.forEach((candidate, i) => {
    const next = Math.abs(candidate - value);
    if (next < distance) {
      closest = i;
      distance = next;
    }
  });
  return closest;
}

// The slider is wired up by routes/app.client.ts through the data-* attributes.
const RangeField = (props: {
  id: string;
  label: string;
  /** Selectable values, in slider order. */
  values: readonly number[];
  /** Value currently applied via the URL. */
  value: number;
  /** Display text for each entry of `values` (shown live while dragging). */
  readouts: readonly string[];
  /** Display text for the applied URL value (may sit between two steps). */
  initialReadout: string;
  hint: [string, string];
  /** Query param this slider writes to. */
  param: keyof SearchParams;
  /** Selecting this value removes the param. */
  clearValue: number;
}) =>
  html`<div class="flex flex-col gap-2">
  <div class="flex items-baseline justify-between gap-2">
    <label class=${labelClass} for=${props.id}>${props.label}</label>
    <span class="text-sm font-medium text-black tabular-nums dark:text-white" id=${`${props.id}-readout`}>${props.initialReadout}</span>
  </div>
  <input class="focus-visible:ring-accent/30 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:outline-none" data-clear=${props.clearValue} data-param=${props.param} data-readouts=${JSON.stringify(props.readouts)} data-values=${props.values.join(",")} id=${props.id} max=${props.values.length - 1} min="0" step="1" type="range" value=${closestIndex(props.values, props.value)}>
  <div class="text-muted flex justify-between text-[11px] tabular-nums">
    <span>${props.hint[0]}</span>
    <span>${props.hint[1]}</span>
  </div>
</div>`;

export const ApiDelay = (props: { idPrefix: string; searchParams: SearchParams }) => {
  const current = getApiDelayMs(props.searchParams);
  return RangeField({
    id: `${props.idPrefix}-api-delay`,
    label: "API delay",
    values: API_DELAY_VALUES,
    value: current,
    readouts: API_DELAY_VALUES.map(formatApiDelay),
    initialReadout: formatApiDelay(current),
    hint: ["Off", "3s"],
    param: "delay",
    clearValue: 0,
  });
};

export const BookFilters = (props: { idPrefix: string; searchParams: SearchParams }) => {
  const filters = props.searchParams;
  const activeCount = Object.entries(filters).filter(([key, value]) => key !== "page" && key !== "delay" && Boolean(value)).length;
  return html`<div class="flex min-h-0 flex-1 flex-col">
  <div class="min-h-0 flex-1 touch-pan-y [scrollbar-gutter:stable] overflow-x-hidden overflow-y-auto overscroll-contain px-1 pb-6">
    <div class="flex flex-col gap-6">
      ${RangeField({
        id: `${props.idPrefix}-filter-year`,
        label: "Published before",
        values: YEAR_FILTER_VALUES,
        value: Number(filters.year ?? MAX_YEAR),
        readouts: YEAR_FILTER_VALUES.map((v) => (v === MAX_YEAR ? "Any year" : String(v))),
        initialReadout: filters.year ? filters.year : "Any year",
        hint: [String(MIN_YEAR), String(MAX_YEAR)],
        param: "year",
        clearValue: MAX_YEAR,
      })}
      ${RangeField({
        id: `${props.idPrefix}-filter-rating`,
        label: "Minimum rating",
        values: RATING_FILTER_VALUES,
        value: Number(filters.rating ?? MIN_RATING),
        readouts: RATING_FILTER_VALUES.map((v) => (v > 0 ? `${v}+ stars` : "Any rating")),
        initialReadout: Number(filters.rating) > 0 ? `${filters.rating}+ stars` : "Any rating",
        hint: ["Any", `${MAX_RATING} stars`],
        param: "rating",
        clearValue: MIN_RATING,
      })}
      ${RangeField({
        id: `${props.idPrefix}-filter-pages`,
        label: "Max pages",
        values: PAGE_FILTER_VALUES,
        value: Number(filters.pages ?? MAX_PAGES),
        readouts: PAGE_FILTER_VALUES.map((v) => (v === MAX_PAGES ? "Any length" : `${v.toLocaleString("en-US")} pages`)),
        initialReadout: filters.pages ? `${Number(filters.pages).toLocaleString("en-US")} pages` : "Any length",
        hint: [String(MIN_PAGES), MAX_PAGES.toLocaleString("en-US")],
        param: "pages",
        clearValue: MAX_PAGES,
      })}

      <div class="flex flex-col gap-2">
        <label class=${labelClass} for=${`${props.idPrefix}-filter-language`}>Language</label>
        <span class="relative block min-w-0">
          <select class="border-divider focus:border-accent focus:ring-accent/25 dark:border-divider-dark disabled:bg-card disabled:text-muted dark:disabled:bg-card-dark w-full appearance-none rounded-md border bg-white px-3 py-2 pr-8 text-sm text-black transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#1c1c1c] dark:text-white" data-param="language" id=${`${props.idPrefix}-filter-language`}>
            ${LANGUAGES.map((language) =>
              html`<option value=${language.value} ${language.value === (filters.language ?? "en") ? html`selected` : ""}>${language.label}</option>`,
            )}
          </select>
          ${Icon({ name: "chevron-down", class: "text-muted pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2" })}
        </span>
      </div>

      <fieldset class="flex flex-col gap-2">
        <legend class="text-muted mb-2 text-xs font-semibold tracking-wide uppercase">Book lists</legend>
        ${LISTS.map((list) =>
          html`<label class="hover:bg-card dark:hover:bg-card-dark -mx-2 flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors">
          <input class="accent-action size-4 w-auto cursor-pointer disabled:cursor-not-allowed disabled:opacity-60" ${filters.list === list.slug ? html`checked` : ""} data-list=${list.slug} type="checkbox">
          ${list.name}
        </label>`,
        )}
      </fieldset>
    </div>
  </div>

  ${activeCount > 0
    ? html`<div class="border-divider dark:border-divider-dark border-t pt-3">
    <a class=${buttonClasses({ class: "w-full", variant: "secondary" })} href=${buildHref(filters.delay ? { delay: filters.delay } : {})}>
      Clear all filters
    </a>
  </div>`
    : ""}
</div>`;
};

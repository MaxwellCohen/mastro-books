import { parseSearchParams, type RawSearchParams, type SearchParams } from "./url-state.ts";

/** Reads the catalog query params from a request URL (first value wins, like the other ports). */
export function searchParamsOf(url: URL): SearchParams {
  const raw: RawSearchParams = {};
  for (const key of url.searchParams.keys()) raw[key] ??= url.searchParams.getAll(key);
  return parseSearchParams(raw);
}

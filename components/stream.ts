import { html, unsafeInnerHtml, type Html } from "@mastrojs/mastro";

/**
 * Mastro streams in document order, so a slow region blocks everything after it. Emit the
 * skeleton first, then the real content once its promise resolves, followed by a rule that hides
 * the skeleton. `name` must be a trusted constant.
 */
export const Streamed = (name: string, skeleton: Html, content: Promise<Html>) =>
  html`<div data-skeleton=${name}>${skeleton}</div>${content.then(
    (resolved) => html`${unsafeInnerHtml(`<style>[data-skeleton="${name}"]{display:none}</style>`)}${resolved}`,
  )}`;

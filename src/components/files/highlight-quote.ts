import { findTextRange } from "@/utils/find-text-range";

/** The name that the styles in globals.css use. */
const HIGHLIGHT_NAME = "proof";

/** Marks the quote in the page and scrolls to it. */
export function highlightQuote(page: HTMLElement, quote?: string) {
  CSS.highlights.delete(HIGHLIGHT_NAME);
  const range = quote && findTextRange(page, quote);
  if (!range) return;

  CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(range));
  const distanceFromTop =
    range.getBoundingClientRect().top - page.getBoundingClientRect().top;
  page.scrollTo({
    top: page.scrollTop + distanceFromTop - page.clientHeight / 3,
    behavior: "smooth",
  });
}

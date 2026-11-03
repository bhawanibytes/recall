import { removeExtraSpaces } from "@/utils/remove-extra-spaces";

/** Checks that the quote is really in the text, word for word. */
export function isQuoteInText(quote: string, text: string) {
  const cleanQuote = removeExtraSpaces(quote);
  if (cleanQuote === "") return false;
  return removeExtraSpaces(text).includes(cleanQuote);
}

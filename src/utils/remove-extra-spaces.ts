/** Also turns line breaks into single spaces. */
export function removeExtraSpaces(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

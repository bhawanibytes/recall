import { extractText } from "unpdf";

/** Returns the text of every page. */
export async function readPdf(content: Uint8Array) {
  const { text: pages } = await extractText(content, { mergePages: false });

  const hasText = pages.some((page) => page.trim() !== "");
  if (!hasText) throw new Error("This PDF has no text. It may be a scan.");
  return pages;
}

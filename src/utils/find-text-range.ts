/**
 * Finds a quote on the screen, so it can be marked.
 * Spaces are ignored, because PDFs often have them in unexpected places.
 */
export function findTextRange(container: Node, quote: string) {
  const letters: { node: Node; offset: number }[] = [];
  let text = "";

  const textNodes = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  while (textNodes.nextNode()) {
    const node = textNodes.currentNode;
    const content = node.textContent ?? "";
    for (let offset = 0; offset < content.length; offset++) {
      const letter = content.charAt(offset);
      if (letter.trim() === "") continue;
      text += letter;
      letters.push({ node, offset });
    }
  }

  const searchedText = quote.replace(/\s/g, "");
  const start = text.indexOf(searchedText);
  const firstLetter = letters[start];
  const lastLetter = letters[start + searchedText.length - 1];
  if (!firstLetter || !lastLetter) return;

  const range = document.createRange();
  range.setStart(firstLetter.node, firstLetter.offset);
  range.setEnd(lastLetter.node, lastLetter.offset + 1);
  return range;
}

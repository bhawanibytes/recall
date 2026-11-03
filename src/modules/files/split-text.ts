const MAX_PASSAGE_LENGTH = 600;

/** Splits a text into passages of whole lines, each about one paragraph long. */
export function splitIntoPassages(text: string) {
  const passages: string[] = [];
  let passage = "";

  for (const line of text.split("\n")) {
    const isParagraphEnd = line.trim() === "";
    const isTooLong = passage.length + line.length > MAX_PASSAGE_LENGTH;

    if (passage && (isParagraphEnd || isTooLong)) {
      passages.push(passage.trim());
      passage = "";
    }
    if (!isParagraphEnd) passage += `${line}\n`;
  }

  if (passage) passages.push(passage.trim());
  return passages;
}

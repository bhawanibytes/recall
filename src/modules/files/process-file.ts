import { downloadFile } from "@/libs/storage";
import { savePieces } from "@/modules/search/piece-store";
import type { FileJob } from "./file-job";
import { readPdf } from "./read-pdf";
import { readYouTubeVideo } from "./read-youtube";
import { splitIntoPassages } from "./split-text";

/** Reads a file and makes it searchable for its owner. */
export async function processFile(job: FileJob) {
  const { ownerId, fileId, fileName, source } = job;
  const passages = await readPassages(source);
  const pieces = passages.map((passage) => ({ fileId, fileName, ...passage }));
  await savePieces(ownerId, fileId, pieces);
}

async function readPassages(source: FileJob["source"]) {
  if (source.type === "youtube") return readYouTubeVideo(source.videoId);

  const content = await downloadFile(source.storageKey);
  if (source.type === "pdf") return splitPages(await readPdf(content));

  const text = new TextDecoder().decode(content);
  return splitIntoPassages(text).map((passage) => ({ text: passage }));
}

/** Splits every page into passages that remember their page number. */
export function splitPages(pages: string[]) {
  return pages.flatMap((pageText, index) =>
    splitIntoPassages(pageText).map((text) => ({ text, page: index + 1 })),
  );
}

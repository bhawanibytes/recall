import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { RecallFile } from "@/components/api-provider";
import type { Box } from "@/components/desk/desk-layout";
import { highlightQuote } from "./highlight-quote";
import { useFileUrl } from "./use-files";
import { useTextFile } from "./use-text-file";

const PdfPage = dynamic(() => import("./pdf-page"), { ssr: false });

/** The place that the reader opens and marks. */
export type Proof = { quote: string; page?: number; second?: number };

type ReaderProps = { file: RecallFile; box: Box; proof?: Proof };

/** Shows the open file at the place of the proof. */
export function FileReader({ file, box, proof }: ReaderProps) {
  if (file.type === "youtube") {
    return <VideoReader file={file} box={box} proof={proof} />;
  }
  if (file.type === "pdf") {
    return <PdfReader file={file} box={box} proof={proof} />;
  }
  return <TextReader file={file} box={box} proof={proof} />;
}

function PdfReader({ file, box, proof }: ReaderProps) {
  const url = useFileUrl(file.id);
  const pageRef = useRef<HTMLDivElement>(null);
  const [pageNumber, setPageNumber] = useState(proof?.page ?? 1);
  const [pageCount, setPageCount] = useState(0);

  function markProof() {
    if (pageRef.current) highlightQuote(pageRef.current, proof?.quote);
  }

  if (!url) return null;
  return (
    <div className="absolute animate-appear" style={box}>
      <div
        ref={pageRef}
        className="h-full overflow-x-hidden overflow-y-auto rounded-sm bg-paper pb-14 text-paper-ink shadow-xl"
      >
        <PdfPage
          url={url}
          pageNumber={pageNumber}
          width={box.width}
          hasText
          onPageCount={setPageCount}
          onReady={markProof}
        />
      </div>
      {pageCount > 1 && (
        <nav className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl bg-ink p-1 text-sm text-ink-inverted">
          <button
            type="button"
            aria-label="Previous page"
            disabled={pageNumber === 1}
            onClick={() => setPageNumber(pageNumber - 1)}
            className="px-2.5 py-1 disabled:opacity-40"
          >
            ‹
          </button>
          <span>
            {pageNumber} of {pageCount}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={pageNumber === pageCount}
            onClick={() => setPageNumber(pageNumber + 1)}
            className="px-2.5 py-1 disabled:opacity-40"
          >
            ›
          </button>
        </nav>
      )}
    </div>
  );
}

function TextReader({ file, box, proof }: ReaderProps) {
  const text = useTextFile(file.id);
  const pageRef = useRef<HTMLDivElement>(null);
  const quote = proof?.quote;

  useEffect(() => {
    if (pageRef.current) highlightQuote(pageRef.current, quote);
  }, [text, quote]);

  return (
    <div
      ref={pageRef}
      style={box}
      className="absolute animate-appear overflow-y-auto rounded-sm bg-paper p-12 font-serif leading-relaxed whitespace-pre-wrap text-paper-ink shadow-xl max-sm:p-6"
    >
      {text}
    </div>
  );
}

function VideoReader({ file, box, proof }: ReaderProps) {
  const start = Math.floor(proof?.second ?? 0);
  return (
    <iframe
      title={file.name}
      src={`https://www.youtube-nocookie.com/embed/${file.videoId}?start=${start}`}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      style={box}
      className="absolute animate-appear rounded-xl shadow-xl"
    />
  );
}

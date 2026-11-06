"use client";

import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

type PdfPageProps = {
  url: string;
  pageNumber: number;
  width: number;
  /** Needed for marking a quote, but not for a small preview. */
  hasText?: boolean;
  onPageCount?: (pageCount: number) => void;
  onReady?: () => void;
};

export default function PdfPage({
  url,
  pageNumber,
  width,
  hasText = false,
  onPageCount,
  onReady,
}: PdfPageProps) {
  return (
    <Document
      file={url}
      loading={null}
      // A broken PDF stays empty instead of breaking the whole page
      suspense={false}
      error={null}
      onLoadSuccess={({ numPages }) => onPageCount?.(numPages)}
    >
      <Page
        pageNumber={pageNumber}
        width={width}
        loading={null}
        renderAnnotationLayer={false}
        renderTextLayer={hasText}
        onRenderTextLayerSuccess={onReady}
      />
    </Document>
  );
}

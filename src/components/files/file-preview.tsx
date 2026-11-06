import dynamic from "next/dynamic";
import type { RecallFile } from "@/components/api-provider";
import { useFileUrl } from "./use-files";
import { useTextFile } from "./use-text-file";

const PdfPage = dynamic(() => import("./pdf-page"), { ssr: false });

const PREVIEW_WIDTH = 480;
const PREVIEW_TEXT_LENGTH = 900;

/** How a closed file looks: its first page, its first lines or a picture. */
export function FilePreview({ file }: { file: RecallFile }) {
  if (file.type === "youtube") return <VideoPreview file={file} />;
  if (file.type === "pdf") return <PdfPreview file={file} />;
  return <TextPreview file={file} />;
}

function PdfPreview({ file }: { file: RecallFile }) {
  const url = useFileUrl(file.id);
  if (!url) return null;
  return (
    <div className="[&_canvas]:h-auto! [&_canvas]:w-full!">
      <PdfPage url={url} pageNumber={1} width={PREVIEW_WIDTH} />
    </div>
  );
}

function TextPreview({ file }: { file: RecallFile }) {
  const text = useTextFile(file.id);
  return (
    <p className="p-[9cqw] font-serif text-[3.6cqw] leading-relaxed whitespace-pre-wrap">
      {text.slice(0, PREVIEW_TEXT_LENGTH)}
    </p>
  );
}

function VideoPreview({ file }: { file: RecallFile }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already small
    <img
      src={`https://i.ytimg.com/vi/${file.videoId}/hqdefault.jpg`}
      alt=""
      draggable={false}
      className="size-full object-cover"
    />
  );
}

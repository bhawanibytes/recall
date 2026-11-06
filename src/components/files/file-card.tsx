import { motion } from "motion/react";
import { useRef } from "react";
import type { RecallFile } from "@/components/api-provider";
import type { Place } from "@/components/desk/desk-layout";
import { FilePreview } from "./file-preview";

type FileCardProps = {
  file: RecallFile;
  /** Without a place, the card is hidden. */
  place?: Place;
  isOnTable: boolean;
  /** The files fade when they don't contain the answer. */
  isFaded: boolean;
  onOpen: () => void;
};

/** A file on the desk. It moves by itself when it gets another place. */
export function FileCard({
  file,
  place,
  isOnTable,
  isFaded,
  onOpen,
}: FileCardProps) {
  const wasDragged = useRef(false);
  const isVideo = file.type === "youtube";
  const target = place
    ? { ...place, opacity: isFaded ? 0.5 : 1 }
    : { opacity: 0 };
  // Takes back what a person has dragged
  const dragReset = isOnTable ? {} : { x: 0, y: 0 };

  return (
    <motion.button
      type="button"
      aria-label={`Open ${file.name}`}
      disabled={!place}
      initial={false}
      animate={{ ...target, ...dragReset }}
      transition={{ type: "spring", duration: 0.75, bounce: 0.12 }}
      whileHover={isOnTable ? { scale: 1.03 } : undefined}
      drag={isOnTable}
      dragMomentum={false}
      onPointerDown={() => {
        wasDragged.current = false;
      }}
      onDragStart={() => {
        wasDragged.current = true;
      }}
      onClick={() => {
        // The browser also reports a click at the end of dragging
        if (!wasDragged.current) onOpen();
      }}
      className={`@container absolute flex flex-col overflow-hidden bg-paper text-left text-paper-ink shadow-lg select-none disabled:pointer-events-none ${isVideo ? "rounded-xl" : "rounded-sm"}`}
    >
      <FilePreview file={file} />
      {file.status === "waiting" && <ReadingEffect />}
      {file.status !== "ready" && isOnTable && (
        <span className="absolute top-1/4 left-1/2 -translate-x-1/2 rounded-full bg-ink px-3 py-1.5 text-sm font-medium whitespace-nowrap text-ink-inverted">
          {file.status === "waiting" ? "Reading" : "Couldn’t read it"}
        </span>
      )}
    </motion.button>
  );
}

function ReadingEffect() {
  return (
    <span className="absolute inset-x-0 h-[30%] animate-scan border-b-3 border-proof bg-linear-to-b from-transparent to-proof/60" />
  );
}

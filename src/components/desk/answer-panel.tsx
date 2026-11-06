import { useState } from "react";
import type { ProvenSentence } from "@/modules/search/answer";
import { SmallButton } from "@/components/small-button";
import { describeSource } from "./describe-source";

type AnswerPanelProps = {
  question: string;
  sentences: ProvenSentence[];
  isAnswering: boolean;
  hasFailed: boolean;
  /** The name of the file if only one file is searched. */
  onlyFileName?: string;
  activeIndex: number;
  onSelect: (index: number) => void;
  onRetry: () => void;
  onAskAllFiles: () => void;
};

export function AnswerPanel({
  question,
  sentences,
  isAnswering,
  hasFailed,
  onlyFileName,
  activeIndex,
  onSelect,
  onRetry,
  onAskAllFiles,
}: AnswerPanelProps) {
  const hasNoAnswer = !isAnswering && !hasFailed && sentences.length === 0;

  return (
    <section
      aria-live="polite"
      className="absolute top-21 left-11 w-[calc(44%-40px)] max-md:inset-x-0 max-md:top-16 max-md:px-5 max-md:max-h-[calc(48%-4.5rem)] max-md:w-auto max-md:overflow-y-auto"
    >
      <h2 className="mb-3.5 font-display text-3xl leading-tight font-semibold tracking-tight text-balance wrap-anywhere max-md:mb-2 max-md:text-2xl">
        {question}
      </h2>

      {sentences.map((sentence, index) => (
        <button
          key={index}
          type="button"
          aria-pressed={index === activeIndex}
          onClick={() => onSelect(index)}
          className="-mx-4 block w-[calc(100%+2rem)] animate-appear rounded-2xl px-4 py-2.5 text-left text-lg leading-snug hover:bg-veil aria-pressed:bg-selected"
        >
          {sentence.text}
          <SourceNumber number={index + 1} isActive={index === activeIndex} />
          <small className="mt-0.5 block text-sm text-ink-soft">
            {describeSource(sentence.source)}
          </small>
        </button>
      ))}

      {isAnswering && sentences.length === 0 && (
        <p className="animate-pulse text-ink-soft">
          {onlyFileName
            ? `Looking in ${onlyFileName}`
            : "Looking in your files"}
        </p>
      )}
      {hasFailed && (
        <>
          <p className="mb-3 text-lg">The answer could not be completed.</p>
          <SmallButton onClick={onRetry}>Try again</SmallButton>
        </>
      )}
      {hasNoAnswer && (
        <>
          <p className="mb-3 text-lg">
            {onlyFileName ?? "Your files"} {onlyFileName ? "doesn’t" : "don’t"}{" "}
            say.
          </p>
          {onlyFileName && (
            <SmallButton onClick={onAskAllFiles}>Ask all files</SmallButton>
          )}
        </>
      )}
      {!isAnswering && sentences.length > 0 && (
        <div className="mt-3">
          <CopyButton question={question} sentences={sentences} />
        </div>
      )}
    </section>
  );
}

function SourceNumber({
  number,
  isActive,
}: {
  number: number;
  isActive: boolean;
}) {
  return (
    <span
      className={`ml-2 inline-grid size-5 place-items-center rounded-full align-[3px] text-xs font-semibold transition-colors ${isActive ? "bg-proof text-paper-ink" : "ring-[1.5px] ring-current/45 ring-inset"}`}
    >
      {number}
    </span>
  );
}

function CopyButton({
  question,
  sentences,
}: Pick<AnswerPanelProps, "question" | "sentences">) {
  const [isCopied, setIsCopied] = useState(false);

  async function copyAnswer() {
    const answer = sentences.map(({ text }, i) => `${text} [${i + 1}]`);
    const sources = sentences.map(
      ({ source }, i) => `[${i + 1}] ${describeSource(source)}`,
    );
    const text = [question, answer.join("\n"), sources.join("\n")].join("\n\n");
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
  }

  return (
    <SmallButton onClick={copyAnswer}>
      {isCopied ? "Copied" : "Copy with sources"}
    </SmallButton>
  );
}

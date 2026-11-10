import { useEffect, useRef } from "react";
import { SmallButton } from "@/components/small-button";
import { AnswerSentence } from "./answer-sentence";
import { CopyButton } from "./copy-button";
import type { Turn } from "./use-conversation";

export type SelectedSentence = { turnId: string; index: number };

type ConversationProps = {
  turns: Turn[];
  isAnswering: boolean;
  errorMessage?: string;
  /** The name of the file if only one file is searched. */
  onlyFileName?: string;
  selected?: SelectedSentence;
  onSelect: (sentence: SelectedSentence) => void;
  onRetry: () => void;
  onAskAllFiles: (question: string) => void;
};

export function Conversation({
  turns,
  isAnswering,
  errorMessage,
  onlyFileName,
  selected,
  onSelect,
  onRetry,
  onAskAllFiles,
}: ConversationProps) {
  const listRef = useRef<HTMLElement>(null);
  const newestTurnRef = useRef<HTMLElement>(null);
  const newestTurn = turns.at(-1);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: newestTurnRef.current?.offsetTop,
      behavior: "smooth",
    });
  }, [turns.length, newestTurn?.reply, newestTurn?.sentences.length]);

  return (
    <section
      ref={listRef}
      aria-live="polite"
      className="absolute top-19 bottom-44 left-7 w-[calc(44%-24px)] space-y-7 overflow-y-auto px-4 pt-2 max-md:inset-x-0 max-md:top-14 max-md:bottom-auto max-md:max-h-[calc(48%-4rem)] max-md:w-auto max-md:px-5"
    >
      {turns.map((turn) => {
        const isNewest = turn === newestTurn;
        const isWaiting = isNewest && isAnswering;
        const hasFailed = isNewest && Boolean(errorMessage);
        const hasSentences = turn.sentences.length > 0;

        return (
          <article key={turn.id} ref={isNewest ? newestTurnRef : undefined}>
            <h2
              className={`mb-2 font-display leading-tight font-semibold tracking-tight text-balance wrap-anywhere ${isNewest ? "text-3xl max-md:text-2xl" : "text-xl text-ink-soft"}`}
            >
              {turn.question}
            </h2>

            {turn.reply && (
              <p className="animate-appear text-lg">{turn.reply}</p>
            )}
            {turn.sentences.map((sentence, index) => (
              <AnswerSentence
                key={index}
                sentence={sentence}
                number={index + 1}
                isSelected={
                  selected?.turnId === turn.id && selected.index === index
                }
                onSelect={() => onSelect({ turnId: turn.id, index })}
              />
            ))}

            {isWaiting && !turn.reply && !hasSentences && (
              <p className="animate-pulse text-ink-soft">
                {turn.hasSearched
                  ? `Looking in ${onlyFileName ?? "your files"}`
                  : "Thinking"}
              </p>
            )}
            {hasFailed && (
              <>
                <p className="mb-3 text-lg">{errorMessage}</p>
                <SmallButton onClick={onRetry}>Try again</SmallButton>
              </>
            )}
            {!isWaiting && !hasFailed && turn.hasSearched && !hasSentences && (
              <>
                <p className="mb-3 text-lg">I couldn’t find that in there.</p>
                {isNewest && onlyFileName && (
                  <SmallButton onClick={() => onAskAllFiles(turn.question)}>
                    Ask all files
                  </SmallButton>
                )}
              </>
            )}
            {!isWaiting && hasSentences && (
              <div className="mt-2">
                <CopyButton
                  question={turn.question}
                  sentences={turn.sentences}
                />
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

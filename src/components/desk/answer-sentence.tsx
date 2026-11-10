import type { ProvenSentence } from "@/modules/search/answer";
import { describeSource } from "./describe-source";

type AnswerSentenceProps = {
  sentence: ProvenSentence;
  number: number;
  isSelected: boolean;
  onSelect: () => void;
};

/** A click opens the place in the file that proves the sentence. */
export function AnswerSentence({
  sentence,
  number,
  isSelected,
  onSelect,
}: AnswerSentenceProps) {
  const numberStyle = isSelected
    ? "bg-proof text-paper-ink"
    : "ring-[1.5px] ring-current/45 ring-inset";

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className="-mx-4 block w-[calc(100%+2rem)] animate-appear rounded-2xl px-4 py-2.5 text-left text-lg leading-snug hover:bg-veil aria-pressed:bg-selected"
    >
      {sentence.text}
      <span
        className={`ml-2 inline-grid size-5 place-items-center rounded-full align-[3px] text-xs font-semibold transition-colors ${numberStyle}`}
      >
        {number}
      </span>
      <small className="mt-0.5 block text-sm text-ink-soft">
        {describeSource(sentence.source)}
      </small>
    </button>
  );
}

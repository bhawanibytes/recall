import { useState } from "react";

type QuestionBarProps = {
  /** The name of the file if only one file is searched. */
  onlyFileName?: string;
  onAskAllFiles: () => void;
  onSubmit: (text: string) => void;
};

export function QuestionBar({
  onlyFileName,
  onAskAllFiles,
  onSubmit,
}: QuestionBarProps) {
  const [text, setText] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (text.trim() === "") return;
    onSubmit(text.trim());
    setText("");
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-center rounded-[18px] bg-card p-1.5 shadow-lg focus-within:outline-2 focus-within:outline-ink"
    >
      {onlyFileName && (
        <button
          type="button"
          title="Ask all files again"
          onClick={onAskAllFiles}
          className="ml-1 max-w-[45%] truncate rounded-xl bg-hover px-3 py-1.5 text-[15px] font-medium"
        >
          Only {onlyFileName} ×
        </button>
      )}
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={500}
        aria-label="Your question"
        placeholder={
          onlyFileName ? "Ask this file" : "Ask, or paste a YouTube link"
        }
        className="min-w-0 flex-1 bg-transparent px-4 py-2.5 outline-none placeholder:text-ink-soft"
      />
      <button
        type="submit"
        aria-label="Ask"
        className="grid size-11.5 shrink-0 place-items-center rounded-[13px] bg-ink text-xl text-ink-inverted transition active:scale-90"
      >
        ↑
      </button>
    </form>
  );
}

import { AccountLine } from "@/components/account/account-line";
import type { RecallFile } from "@/components/api-provider";
import {
  EXAMPLE_FILES,
  EXAMPLE_QUESTIONS,
} from "@/components/files/example-files";
import { SmallButton } from "@/components/small-button";

type StartHelpProps = {
  files: RecallFile[];
  onAddExamples: () => void;
  onAsk: (question: string) => void;
};

/** What a visitor can do first, below the question box. */
export function StartHelp({ files, onAddExamples, onAsk }: StartHelpProps) {
  const exampleNames = EXAMPLE_FILES.map(({ name }) => name);
  const hasAllExamples = exampleNames.every((name) =>
    files.some((file) => file.name === name && file.status === "ready"),
  );

  return (
    <div className="mt-3 flex flex-col items-center gap-3 text-[15px] max-md:mt-2 max-md:gap-2">
      <div className="flex flex-wrap justify-center gap-1.5">
        {files.length === 0 && (
          <SmallButton onClick={onAddExamples}>Try example files</SmallButton>
        )}
        {hasAllExamples &&
          EXAMPLE_QUESTIONS.map((question) => (
            <SmallButton key={question} onClick={() => onAsk(question)}>
              {question}
            </SmallButton>
          ))}
      </div>
      {files.length === 0 && (
        <p className="text-center text-balance text-ink-soft">
          Please don’t add private files. Google’s free AI reads them and may
          learn from them.
        </p>
      )}
      <AccountLine />
    </div>
  );
}

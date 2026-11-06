import { useRef } from "react";
import type { RecallFile, SavedQuestion } from "@/components/api-provider";
import { HeaderButton } from "@/components/header-button";
import { Menu } from "./menu";
import { ThemeButton } from "./theme-button";

type DeskHeaderProps = {
  files: RecallFile[];
  earlierQuestions: SavedQuestion[];
  isOnTable: boolean;
  onShowTable: () => void;
  onShowFile: (file: RecallFile) => void;
  onShowQuestion: (question: SavedQuestion) => void;
  onAddFile: (file: File) => void;
};

export function DeskHeader({
  files,
  earlierQuestions,
  isOnTable,
  onShowTable,
  onShowFile,
  onShowQuestion,
  onAddFile,
}: DeskHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function addChosenFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onAddFile(file);
    // Allows choosing the same file again
    event.target.value = "";
  }

  return (
    <header className="absolute inset-x-0 top-0 flex items-center gap-2 px-6 py-4 max-md:gap-1 max-md:px-3.5 max-md:py-3">
      <button
        type="button"
        onClick={onShowTable}
        className="mr-auto font-display text-xl font-semibold tracking-tight"
      >
        Recall
      </button>
      {!isOnTable && <HeaderButton onClick={onShowTable}>Back</HeaderButton>}
      {files.length > 0 && (
        <Menu
          label="Files"
          items={files}
          getName={(file) => file.name}
          onSelect={onShowFile}
        />
      )}
      {earlierQuestions.length > 0 && (
        <Menu
          label="Questions"
          items={earlierQuestions}
          getName={(saved) => saved.question}
          onSelect={onShowQuestion}
        />
      )}
      <HeaderButton
        aria-label="Add a file"
        onClick={() => fileInputRef.current?.click()}
      >
        <span className="max-md:hidden">Add a file</span>
        <span className="px-1 text-xl md:hidden">+</span>
      </HeaderButton>
      <ThemeButton />
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.md"
        hidden
        onChange={addChosenFile}
      />
    </header>
  );
}

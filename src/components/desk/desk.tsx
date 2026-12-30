"use client";

import { useEffect, useState } from "react";
import type { RecallFile, SavedQuestion } from "@/components/api-provider";
import { DeleteButton } from "@/components/files/delete-button";
import { downloadExampleFiles } from "@/components/files/example-files";
import { FileCard } from "@/components/files/file-card";
import { FileReader } from "@/components/files/file-reader";
import {
  useAddFile,
  useAddYouTubeVideo,
  useDeleteFile,
  useFiles,
} from "@/components/files/use-files";
import { findYouTubeId } from "@/modules/files/youtube-link";
import { Conversation, type SelectedSentence } from "./conversation";
import { DeskHeader } from "./desk-header";
import {
  getReaderBox,
  getSearchPlace,
  getShelfPlace,
  getTablePlace,
  MAX_FILES_ON_DESK,
  type Size,
} from "./desk-layout";
import { Introduction } from "./introduction";
import { QuestionBar } from "./question-bar";
import { StartHelp } from "./start-help";
import { useConversation } from "./use-conversation";
import { useElementSize } from "./use-element-size";

type View = "table" | "file" | "conversation";

const TABLE_COLORS = {
  pdf: "bg-table-pdf",
  text: "bg-table-text",
  youtube: "bg-table-youtube",
};

/** The whole app: files lie on a table, and the bar asks them questions. */
export function Desk() {
  const files = useFiles();
  const conversation = useConversation();
  const addFile = useAddFile();
  const addYouTubeVideo = useAddYouTubeVideo();
  const deleteFile = useDeleteFile();
  const { ref: deskRef, size: desk } = useElementSize<HTMLElement>();

  const [view, setView] = useState<View>("table");
  const [chosenFileId, setChosenFileId] = useState<string>();
  const [selected, setSelected] = useState<SelectedSentence>();

  // Short replies need no file, so the last proof stays open next to them
  const lastSearch = conversation.turns.findLast((turn) => turn.hasSearched);
  const shownSentence =
    selected ?? (lastSearch && { turnId: lastSearch.id, index: 0 });
  const proof =
    view === "conversation"
      ? conversation.turns.find((turn) => turn.id === shownSentence?.turnId)
          ?.sentences[shownSentence?.index ?? 0]
      : undefined;
  const openFileId = view === "file" ? chosenFileId : proof?.source.fileId;
  const openFile = files.find((file) => file.id === openFileId);
  const chosenFile = files.find((file) => file.id === chosenFileId);
  // Oldest first, so that the others stay where they are when a file is added
  const filesOnDesk = files.slice(0, MAX_FILES_ON_DESK).reverse();
  const hasNoAnswer =
    view === "conversation" &&
    !conversation.isAnswering &&
    lastSearch?.sentences.length === 0;
  const isAddingFile = addFile.isPending || addYouTubeVideo.isPending;
  const error = addFile.error ?? addYouTubeVideo.error ?? deleteFile.error;

  function showTable() {
    setView("table");
    setChosenFileId(undefined);
  }

  function showFile(file: RecallFile) {
    setView("file");
    setChosenFileId(file.id);
  }

  function showSavedQuestion(question: SavedQuestion) {
    conversation.showSavedQuestion(question);
    setView("conversation");
    setChosenFileId(undefined);
    setSelected(undefined);
  }

  function ask(question: string, fileId?: string) {
    if (view !== "conversation") conversation.startAgain();
    void conversation.ask(question, fileId);
    setView("conversation");
    setChosenFileId(fileId);
    setSelected(undefined);
  }

  function submit(text: string) {
    if (findYouTubeId(text)) {
      showTable();
      addYouTubeVideo.mutate(text);
    } else {
      ask(text, chosenFileId);
    }
  }

  async function addExamples() {
    const [firstFile, ...otherFiles] = await downloadExampleFiles();
    if (firstFile) await addFile.mutateAsync(firstFile);
    otherFiles.forEach((file) => addFile.mutate(file));
  }

  /** The table shows whether the file is being read or can't be read. */
  function addOneFile(file: File) {
    showTable();
    addFile.mutate(file);
  }

  function addDroppedFile(event: React.DragEvent) {
    event.preventDefault();
    const [file] = event.dataTransfer.files;
    if (file) addOneFile(file);
  }

  function getPlace(file: RecallFile, index: number, deskSize: Size) {
    const isVideo = file.type === "youtube";
    if (view === "table") return getTablePlace(deskSize, index, isVideo);
    if (file.id === openFileId) {
      return { ...getReaderBox(deskSize, isVideo), rotate: 0 };
    }
    if (!openFile) return getSearchPlace(deskSize, index, isVideo);
    return getShelfPlace(deskSize, index, isVideo);
  }

  useEffect(() => {
    function goBackOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") showTable();
    }
    window.addEventListener("keydown", goBackOnEscape);
    return () => window.removeEventListener("keydown", goBackOnEscape);
  }, []);

  return (
    <main className="h-dvh p-2.5 max-md:p-0">
      <section
        ref={deskRef}
        onDragOver={(event) => event.preventDefault()}
        onDrop={addDroppedFile}
        className={`relative h-full overflow-hidden rounded-[26px] transition-colors duration-700 max-md:rounded-none ${openFile ? TABLE_COLORS[openFile.type] : "bg-table"}`}
      >
        {desk &&
          filesOnDesk.map((file, index) => (
            <FileCard
              key={file.id}
              file={file}
              place={getPlace(file, index, desk)}
              isOnTable={view === "table"}
              isFaded={hasNoAnswer}
              onOpen={() => showFile(file)}
            />
          ))}

        {desk && openFile && (
          <FileReader
            key={`${openFile.id}-${proof?.quote}`}
            file={openFile}
            box={getReaderBox(desk, openFile.type === "youtube")}
            proof={
              proof && {
                quote: proof.quote,
                page: proof.source.page,
                second: proof.source.second,
              }
            }
          />
        )}

        {view === "file" && chosenFile && (
          <div className="absolute top-21 left-11 w-[calc(44%-40px)] max-md:inset-x-5 max-md:top-16 max-md:w-auto">
            <h2 className="mb-3 font-display text-3xl font-semibold tracking-tight wrap-anywhere max-md:text-2xl">
              {chosenFile.name}
            </h2>
            <DeleteButton
              key={chosenFile.id}
              onDelete={() => {
                deleteFile.mutate({ fileId: chosenFile.id });
                showTable();
              }}
            />
          </div>
        )}
        {view === "conversation" && (
          <Conversation
            turns={conversation.turns}
            isAnswering={conversation.isAnswering}
            errorMessage={conversation.errorMessage}
            onlyFileName={chosenFile?.name}
            selected={shownSentence}
            onSelect={setSelected}
            onRetry={() => conversation.askAgain(chosenFileId)}
            onAskAllFiles={(question) => ask(question)}
          />
        )}

        <DeskHeader
          files={files}
          savedQuestions={conversation.savedQuestions}
          isOnTable={view === "table"}
          onShowTable={showTable}
          onShowFile={showFile}
          onShowQuestion={showSavedQuestion}
          onAddFile={addOneFile}
        />

        <div
          className={
            view === "table"
              ? "absolute top-1/2 left-1/2 w-[min(560px,48%)] -translate-1/2 max-md:top-auto max-md:bottom-6 max-md:w-[calc(100%-40px)] max-md:translate-y-0"
              : "absolute bottom-6 left-11 w-[calc(44%-44px)] max-md:inset-x-3 max-md:bottom-3 max-md:w-auto"
          }
        >
          {view === "table" && <Introduction />}
          {isAddingFile && (
            <p role="status" className="mb-2 rounded-xl bg-card px-4 py-2">
              Adding your file
            </p>
          )}
          {error && (
            <p role="alert" className="mb-2 rounded-xl bg-card px-4 py-2">
              {error.message}
            </p>
          )}
          <QuestionBar
            onlyFileName={chosenFile?.name}
            onAskAllFiles={() => setChosenFileId(undefined)}
            onSubmit={submit}
          />
          {view === "table" && (
            <StartHelp files={files} onAddExamples={addExamples} onAsk={ask} />
          )}
        </div>
      </section>
    </main>
  );
}

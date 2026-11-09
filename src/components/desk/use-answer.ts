import { useChat } from "@ai-sdk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import { authClient, startTrialIfNeeded } from "@/libs/auth-client";
import type { ChatMessage } from "@/modules/chat/chat-message";
import { useTRPC, type SavedQuestion } from "@/components/api-provider";

const transport = new DefaultChatTransport<ChatMessage>({
  api: "/api/chat",
  // The server only needs the newest question, not the whole chat
  prepareSendMessagesRequest: ({ body }) => ({ body: body ?? {} }),
});

/** The question on the screen with its answer: a new one or a saved one. */
export function useAnswer() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [question, setQuestion] = useState("");
  const [savedQuestion, setSavedQuestion] = useState<SavedQuestion>();

  const { data: earlierQuestions = [] } = useQuery(
    trpc.questions.list.queryOptions(undefined, { enabled: Boolean(session) }),
  );

  const chat = useChat<ChatMessage>({
    transport,
    onFinish: () => queryClient.invalidateQueries(trpc.questions.pathFilter()),
  });
  const answer = chat.messages.find((message) => message.role === "assistant");
  const newSentences = (answer?.parts ?? [])
    .filter((part) => part.type === "data-sentence")
    .map((part) => part.data);

  async function ask(newQuestion: string, fileId?: string) {
    setQuestion(newQuestion);
    setSavedQuestion(undefined);
    chat.setMessages([]);
    await startTrialIfNeeded();
    await chat.sendMessage(
      { text: newQuestion },
      { body: { question: newQuestion, fileId } },
    );
  }

  function showSavedQuestion(saved: SavedQuestion) {
    chat.stop();
    setQuestion(saved.question);
    setSavedQuestion(saved);
  }

  const isAnswering =
    !savedQuestion &&
    (chat.status === "submitted" || chat.status === "streaming");

  return {
    question,
    sentences: savedQuestion?.sentences ?? newSentences,
    isAnswering,
    errorMessage: savedQuestion ? undefined : chat.error?.message,
    earlierQuestions,
    ask,
    showSavedQuestion,
  };
}

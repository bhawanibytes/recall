import { useChat } from "@ai-sdk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DefaultChatTransport } from "ai";
import { useTRPC, type SavedQuestion } from "@/components/api-provider";
import { authClient, startTrialIfNeeded } from "@/libs/auth-client";
import {
  MAX_EARLIER_MESSAGES,
  type ChatMessage,
} from "@/modules/chat/chat-message";
import type { ProvenSentence } from "@/modules/search/answer";

/** One question with its answer. */
export type Turn = {
  id: string;
  question: string;
  /** A short reply that needed no search, for example to a greeting. */
  reply: string;
  hasSearched: boolean;
  sentences: ProvenSentence[];
};

const transport = new DefaultChatTransport<ChatMessage>({
  api: "/api/chat",
  prepareSendMessagesRequest({ messages, body }) {
    const newestMessage = messages.at(-1);
    const earlierMessages = messages
      .slice(0, -1)
      .slice(-MAX_EARLIER_MESSAGES)
      .map((message) => ({ role: message.role, content: getText(message) }))
      .filter((message) => message.content !== "");

    return {
      body: {
        ...body,
        question: newestMessage && getText(newestMessage),
        earlierMessages,
      },
    };
  },
});

export function useConversation() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();

  const { data: savedQuestions = [] } = useQuery(
    trpc.questions.list.queryOptions(undefined, { enabled: Boolean(session) }),
  );
  const chat = useChat<ChatMessage>({
    transport,
    onFinish: () => queryClient.invalidateQueries(trpc.questions.pathFilter()),
  });

  async function ask(question: string, fileId?: string) {
    if (chat.error) removeFailedQuestion();
    await startTrialIfNeeded();
    await chat.sendMessage({ text: question }, { body: { fileId } });
  }

  /** Otherwise the next answer could belong to the failed question. */
  function removeFailedQuestion() {
    const lastQuestion = chat.messages.findLastIndex(
      (message) => message.role === "user",
    );
    chat.setMessages(chat.messages.slice(0, lastQuestion));
  }

  function startAgain() {
    void chat.stop();
    chat.clearError();
    chat.setMessages([]);
  }

  function showSavedQuestion(saved: SavedQuestion) {
    startAgain();
    chat.setMessages(toMessages(saved));
  }

  return {
    turns: toTurns(chat.messages),
    isAnswering: chat.status === "submitted" || chat.status === "streaming",
    errorMessage: chat.error?.message,
    savedQuestions,
    ask,
    askAgain: (fileId?: string) => chat.regenerate({ body: { fileId } }),
    startAgain,
    showSavedQuestion,
  };
}

function toTurns(messages: ChatMessage[]) {
  const turns: Turn[] = [];

  for (const message of messages) {
    if (message.role === "user") {
      turns.push({
        id: message.id,
        question: getText(message),
        reply: "",
        hasSearched: false,
        sentences: [],
      });
      continue;
    }

    const turn = turns.at(-1);
    if (!turn) continue;
    turn.hasSearched = message.parts.some(({ type }) => type === "data-search");
    turn.sentences = getSentences(message);
    if (!turn.hasSearched) turn.reply = getText(message);
  }
  return turns;
}

function toMessages({ id, question, sentences }: SavedQuestion): ChatMessage[] {
  return [
    {
      id: `${id}-question`,
      role: "user",
      parts: [{ type: "text", text: question }],
    },
    {
      id: `${id}-answer`,
      role: "assistant",
      parts: [
        { type: "data-search", data: { question } },
        ...sentences.map((data) => ({ type: "data-sentence" as const, data })),
      ],
    },
  ];
}

function getSentences(message: ChatMessage) {
  return message.parts
    .filter((part) => part.type === "data-sentence")
    .map((part) => part.data);
}

function getText(message: ChatMessage) {
  const texts = message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text);
  const sentences = getSentences(message).map((sentence) => sentence.text);
  return [...texts, ...sentences].join(" ").trim();
}

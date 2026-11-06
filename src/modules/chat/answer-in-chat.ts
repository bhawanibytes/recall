import { createUIMessageStream } from "ai";
import type { z } from "zod";
import { database } from "@/libs/database";
import { streamAnswer, type ProvenSentence } from "@/modules/search/answer";
import { findPieces } from "@/modules/search/piece-store";
import type { ChatMessage, chatRequestSchema } from "./chat-message";
import { questions } from "./question-tables";

/** Streams the answer to the chat and saves it when it is complete. */
export function answerInChat(
  userId: string,
  { question, fileId }: z.infer<typeof chatRequestSchema>,
) {
  return createUIMessageStream<ChatMessage>({
    async execute({ writer }) {
      // Without this, the browser keeps waiting when there is no answer
      writer.write({ type: "start" });

      const pieces = await findPieces(userId, question, fileId);
      const sentences: ProvenSentence[] = [];

      for await (const sentence of streamAnswer(question, pieces)) {
        sentences.push(sentence);
        writer.write({ type: "data-sentence", data: sentence });
      }

      await database.insert(questions).values({
        id: crypto.randomUUID(),
        ownerId: userId,
        question,
        sentences,
      });
    },
    onError(error) {
      console.error(error);
      return "The answer could not be completed. Please try again.";
    },
  });
}

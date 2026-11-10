import { createUIMessageStream } from "ai";
import { eq } from "drizzle-orm";
import { database } from "@/libs/database";
import { files } from "@/modules/files/file-tables";
import { streamAnswer, type ProvenSentence } from "@/modules/search/answer";
import { findPieces } from "@/modules/search/piece-store";
import type { ChatMessage, ChatRequest } from "./chat-message";
import { questions } from "./question-tables";
import { replyOrSearch } from "./reply-or-search";

const REPLY_ID = "reply";

/** Streams a short reply, or searches the files and streams the answer. */
export function answerInChat(
  userId: string,
  { question, fileId, earlierMessages }: ChatRequest,
) {
  return createUIMessageStream<ChatMessage>({
    async execute({ writer }) {
      const fileNames = await getFileNames(userId);
      const reply = replyOrSearch({ question, earlierMessages, fileNames });

      writer.write({ type: "text-start", id: REPLY_ID });
      for await (const delta of reply.textStream) {
        writer.write({ type: "text-delta", id: REPLY_ID, delta });
      }
      writer.write({ type: "text-end", id: REPLY_ID });

      const [search] = await reply.staticToolCalls;
      if (!search) return;
      writer.write({ type: "data-search", data: search.input });

      const sentences: ProvenSentence[] = [];
      const pieces = await findPieces(userId, search.input.question, fileId);
      for await (const sentence of streamAnswer(
        search.input.question,
        pieces,
      )) {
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

async function getFileNames(ownerId: string) {
  const ownFiles = await database
    .select({ name: files.name })
    .from(files)
    .where(eq(files.ownerId, ownerId));
  return ownFiles.map((file) => file.name);
}

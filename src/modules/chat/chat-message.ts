import type { UIMessage } from "ai";
import { z } from "zod";
import type { ProvenSentence } from "@/modules/search/answer";

/** A chat message whose answer consists of proven sentences. */
export type ChatMessage = UIMessage<never, { sentence: ProvenSentence }>;

/** What the browser sends to ask a question. */
export const chatRequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
  /** Only search this file. */
  fileId: z.uuid().optional(),
});

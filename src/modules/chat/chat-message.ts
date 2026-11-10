import type { UIMessage } from "ai";
import { z } from "zod";
import type { ProvenSentence } from "@/modules/search/answer";

/**
 * An answer is either a short text, or a search with proven sentences.
 * The search comes first, so the browser can show that it has started.
 */
export type ChatMessage = UIMessage<
  never,
  { search: { question: string }; sentence: ProvenSentence }
>;

export const MAX_EARLIER_MESSAGES = 6;

/** What the browser sends for every new message. */
export const chatRequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
  /** Only search this file. */
  fileId: z.uuid().optional(),
  /** Needed to understand questions such as "And when?". */
  earlierMessages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(5000),
      }),
    )
    .max(MAX_EARLIER_MESSAGES),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

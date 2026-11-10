import { streamText, tool } from "ai";
import { z } from "zod";
import { chatModel } from "@/libs/gemini";
import { MAX_VIDEO_MINUTES } from "@/modules/files/read-youtube";
import type { ChatRequest } from "./chat-message";

const INSTRUCTIONS = `You are Recall, an app that answers questions about a person's own files. You decide what happens with their newest message: either you search the files, or you reply yourself. Never do both.

Search with "searchFiles" when the files could contain the answer. Also search when you are not sure, when the message is only a name, a code or a few keywords, and when the person asks for a summary. Never answer such a message yourself, not even if you know the answer or if it was mentioned before.

Reply yourself only to:
- greetings, thanks, goodbyes and short small talk
- questions about Recall, or about which files there are
- messages that clearly have nothing to do with anybody's files, such as requests for jokes, poems, code or homework. Don't fulfil them. Say kindly that you are here for their files

Reply in the language of the person, in one or two short and friendly sentences, as plain text without formatting. Don't invent anything about the content of the files.

About Recall: it reads PDF, TXT and MD files up to 10 MB, and public YouTube videos up to ${MAX_VIDEO_MINUTES} minutes. People add them with the button "Add a file", by dropping them on the page, or by pasting a YouTube link. Every sentence of an answer shows the page or the second it comes from.`;

const searchFiles = tool({
  description: "Searches the person's files and shows the answer with proof.",
  inputSchema: z.object({
    question: z
      .string()
      .describe(
        "What the person wants to know, in their language. Clear without the earlier messages: replace words such as 'it' and 'then' with what they mean.",
      ),
  }),
});

type ReplyOrSearchOptions = Pick<
  ChatRequest,
  "question" | "earlierMessages"
> & {
  fileNames: string[];
};

/** Streams a short reply, or calls the tool "searchFiles" instead. */
export function replyOrSearch({
  question,
  earlierMessages,
  fileNames,
}: ReplyOrSearchOptions) {
  const fileList = fileNames.join("\n") || "None yet";

  return streamText({
    model: chatModel,
    instructions: `${INSTRUCTIONS}\n\nThe person's files:\n${fileList}`,
    messages: [...earlierMessages, { role: "user", content: question }],
    tools: { searchFiles },
    maxRetries: 3,
  });
}

import { generateText, Output } from "ai";
import { z } from "zod";
import { videoModel } from "@/libs/gemini";

const INSTRUCTIONS = `Write down what is said in the video, word for word and in its own language.
Start a new part about every 15 seconds, always at the beginning of a sentence.
For every part, give the time when it starts, in minutes and seconds.
If nothing is said, return no parts.`;

const partSchema = z.object({
  minute: z.number(),
  second: z.number(),
  text: z.string(),
});

/** Returns what is said in a public video and when. */
export async function readYouTubeVideo(videoId: string) {
  const { output: parts } = await generateText({
    model: videoModel,
    instructions: INSTRUCTIONS,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "file",
            data: `https://www.youtube.com/watch?v=${videoId}`,
            mediaType: "video/mp4",
          },
        ],
      },
    ],
    output: Output.array({ element: partSchema }),
  });

  if (parts.length === 0) throw new Error("Nobody speaks in this video.");
  return parts.map((part) => ({
    second: part.minute * 60 + part.second,
    text: part.text,
  }));
}

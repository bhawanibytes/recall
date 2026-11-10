import { APICallError, generateText, Output } from "ai";
import { z } from "zod";
import { videoModel } from "@/libs/gemini";

export const MAX_VIDEO_MINUTES = 20;

/** In longer sections, Gemini's times are sometimes more than a minute off. */
const SECTION_IN_SECONDS = 2 * 60;

const INSTRUCTIONS = `Write down what is said in the video, word for word and in its own language.
Start a new part about every 15 seconds, always at the beginning of a sentence.
For every part, give the time in the video when it starts, as MM:SS.
If nothing is said, return no parts.`;

const partSchema = z.object({ time: z.string(), text: z.string() });

/** Returns what is said in a public video and when. */
export async function readYouTubeVideo(videoId: string) {
  const parts = [];

  for (
    let start = 0;
    start < MAX_VIDEO_MINUTES * 60;
    start += SECTION_IN_SECONDS
  ) {
    const section = await readSection(videoId, start);
    if (!section) break;
    parts.push(...section);
  }

  if (parts.length === 0) throw new Error("Nobody speaks in this video.");
  return parts;
}

export async function isVideoTooLong(videoId: string) {
  const start = MAX_VIDEO_MINUTES * 60;
  try {
    await generateText({
      model: videoModel,
      messages: [
        {
          role: "user",
          content: [
            videoSection(videoId, start, start + 1),
            { type: "text", text: "Reply with OK." },
          ],
        },
      ],
    });
    return true;
  } catch (error) {
    if (isAfterTheEnd(error)) return false;
    throw error;
  }
}

/** Returns nothing if the video ends before this section. */
async function readSection(videoId: string, start: number) {
  const end = start + SECTION_IN_SECONDS;
  try {
    const { output: parts } = await generateText({
      model: videoModel,
      instructions: INSTRUCTIONS,
      messages: [
        { role: "user", content: [videoSection(videoId, start, end)] },
      ],
      output: Output.array({ element: partSchema }),
      // The free plan allows only a few requests a minute
      maxRetries: 5,
    });
    return parts.map(({ time, text }) => ({ second: toSeconds(time), text }));
  } catch (error) {
    if (start > 0 && isAfterTheEnd(error)) return;
    throw error;
  }
}

function videoSection(videoId: string, start: number, end: number) {
  return {
    type: "file" as const,
    data: `https://www.youtube.com/watch?v=${videoId}`,
    mediaType: "video/mp4",
    providerOptions: {
      google: {
        videoMetadata: { startOffset: `${start}s`, endOffset: `${end}s` },
      },
    },
  };
}

/** Gemini calls a section after the end of the video a bad request. */
function isAfterTheEnd(error: unknown) {
  return APICallError.isInstance(error) && error.statusCode === 400;
}

/** "2:05" becomes 125. */
function toSeconds(time: string) {
  const [minutes = 0, seconds = 0] = time.split(":").map(Number);
  return minutes * 60 + seconds;
}

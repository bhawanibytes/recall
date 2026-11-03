import { z } from "zod";

const videoDetailsSchema = z.object({ title: z.string() });

/** Returns nothing if the video doesn't exist or is private. */
export async function getYouTubeTitle(videoId: string) {
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const response = await fetch(
    `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(videoUrl)}`,
  );
  if (!response.ok) return;
  return videoDetailsSchema.parse(await response.json()).title;
}

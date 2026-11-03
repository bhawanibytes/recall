import { expect, test } from "bun:test";
import { findYouTubeId } from "@/modules/files/youtube-link";

test("finds the video ID in every usual kind of link", () => {
  const links = [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
    "https://m.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ?si=abc",
    "https://youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/live/dQw4w9WgXcQ",
  ];

  for (const link of links) {
    expect(findYouTubeId(link)).toBe("dQw4w9WgXcQ");
  }
});

test("finds nothing in other links", () => {
  expect(findYouTubeId("not a link")).toBeUndefined();
  expect(findYouTubeId("https://www.youtube.com/@somebody")).toBeUndefined();
});

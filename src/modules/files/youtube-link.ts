/** Matches watch?v=ID, youtu.be/ID, shorts/ID, live/ID and embed/ID. */
const VIDEO_ID_IN_LINK =
  /(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([\w-]{11})/;

export function findYouTubeId(link: string) {
  return link.match(VIDEO_ID_IN_LINK)?.[1];
}

export type Size = { width: number; height: number };
export type Box = Size & { left: number; top: number };
export type Place = Box & { rotate: number };

export const MAX_FILES_ON_DESK = 6;

/** Fits "md" in the styles: 768 pixels without the margin around the desk. */
const SMALL_SCREEN_WIDTH = 748;
const PAPER_RATIO = 620 / 480;
const VIDEO_RATIO = 9 / 16;

/** Where files lie on the table: the centre and width compared with the table. */
const TABLE_PLACES = [
  { x: 0.15, y: 0.45, width: 0.16, rotate: -7 },
  { x: 0.86, y: 0.42, width: 0.16, rotate: 6 },
  { x: 0.79, y: 0.86, width: 0.14, rotate: -4 },
  { x: 0.24, y: 0.92, width: 0.14, rotate: 5 },
  { x: 0.39, y: 0.1, width: 0.11, rotate: 4 },
  { x: 0.63, y: 0.1, width: 0.11, rotate: -3 },
];
const SMALL_TABLE_PLACES = [
  { x: 0.2, y: 0.24, width: 0.32, rotate: -8 },
  { x: 0.79, y: 0.23, width: 0.32, rotate: 7 },
  { x: 0.64, y: 0.36, width: 0.3, rotate: -3 },
  { x: 0.3, y: 0.37, width: 0.28, rotate: 5 },
];

function isSmallScreen(desk: Size) {
  return desk.width < SMALL_SCREEN_WIDTH;
}

function getCardHeight(width: number, isVideo: boolean) {
  return width * (isVideo ? VIDEO_RATIO : PAPER_RATIO);
}

/** The part of the desk that shows the open file. */
export function getReaderBox(desk: Size, isVideo: boolean): Box {
  const area = isSmallScreen(desk)
    ? {
        left: 16,
        top: desk.height * 0.48,
        width: desk.width - 32,
        height: desk.height * 0.52 - 88,
      }
    : {
        left: desk.width * 0.48,
        top: 70,
        width: desk.width * 0.52 - 40,
        height: desk.height - 96,
      };

  if (!isVideo) {
    const width = Math.min(area.width, 760);
    return { ...area, width, left: area.left + (area.width - width) / 2 };
  }
  const height = Math.min(area.width * VIDEO_RATIO, area.height);
  const width = height / VIDEO_RATIO;
  return {
    left: area.left + (area.width - width) / 2,
    top: area.top + (area.height - height) / 2,
    width,
    height,
  };
}

/** Returns nothing if there is no place left on the table. */
export function getTablePlace(
  desk: Size,
  index: number,
  isVideo: boolean,
): Place | undefined {
  const places = isSmallScreen(desk) ? SMALL_TABLE_PLACES : TABLE_PLACES;
  const place = places[index];
  if (!place) return;

  // In a low window, the cards get smaller, so that they don't cover the title
  const tableWidth = isSmallScreen(desk)
    ? desk.width
    : Math.min(desk.width, desk.height * 1.6);
  const width = place.width * tableWidth * (isVideo ? 1.4 : 1);
  const height = getCardHeight(width, isVideo);
  return {
    left: place.x * desk.width - width / 2,
    top: place.y * desk.height - height / 2,
    width,
    height,
    rotate: place.rotate,
  };
}

/** During the search, four files come forward in two rows on the right. */
export function getSearchPlace(
  desk: Size,
  index: number,
  isVideo: boolean,
): Place | undefined {
  if (isSmallScreen(desk) || index >= 4) return;

  const column = index % 2;
  const row = Math.floor(index / 2);
  const cell = { width: desk.width * 0.25, height: (desk.height - 100) / 2 };
  const maxHeight = cell.height * 0.84;
  const width = isVideo
    ? cell.width * 0.8
    : Math.min(cell.width * 0.8, maxHeight / PAPER_RATIO);
  const height = getCardHeight(width, isVideo);

  return {
    left: desk.width * 0.48 + cell.width * (column + 0.5) - width / 2,
    top: 70 + cell.height * (row + 0.5) - height / 2,
    width,
    height,
    rotate: index % 2 === 0 ? -3 : 4,
  };
}

/** The small files above the question box while a file is open. */
export function getShelfPlace(
  desk: Size,
  index: number,
  isVideo: boolean,
): Place | undefined {
  const width = 46;
  const left = 44 + index * (width + 12);
  const isVisible = !isSmallScreen(desk) && left + width < desk.width * 0.44;
  if (!isVisible) return;

  const height = getCardHeight(width, isVideo);
  return { left, top: desk.height - 100 - height, width, height, rotate: 0 };
}

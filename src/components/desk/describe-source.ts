import type { Piece } from "@/modules/search/piece";
import { formatTime } from "@/utils/format-time";

/** For example "Lease.pdf, page 4" or "Interview, 2:05". */
export function describeSource({ fileName, page, second }: Piece) {
  if (page !== undefined) return `${fileName}, page ${page}`;
  if (second !== undefined) return `${fileName}, ${formatTime(second)}`;
  return fileName;
}

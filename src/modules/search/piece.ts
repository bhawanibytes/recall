import { z } from "zod";

/** A short part of a file: what the search finds and an answer quotes. */
export const pieceSchema = z.object({
  fileId: z.string(),
  fileName: z.string(),
  text: z.string(),
  /** Where the piece is in a document. */
  page: z.number().optional(),
  /** When the piece is said in a video. */
  second: z.number().optional(),
});

export type Piece = z.infer<typeof pieceSchema>;

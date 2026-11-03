import { z } from "zod";

const uploadedFileSchema = z.object({
  type: z.enum(["pdf", "text"]),
  storageKey: z.string().min(1),
});

const youTubeVideoSchema = z.object({
  type: z.literal("youtube"),
  videoId: z.string().length(11),
});

/** Everything the worker needs to read one file. */
export const fileJobSchema = z.object({
  ownerId: z.string().min(1),
  fileId: z.string().min(1),
  fileName: z.string().min(1),
  source: z.discriminatedUnion("type", [
    uploadedFileSchema,
    youTubeVideoSchema,
  ]),
});

export type FileJob = z.infer<typeof fileJobSchema>;

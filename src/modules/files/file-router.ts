import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { database } from "@/libs/database";
import { createDownloadUrl, createUploadUrl } from "@/libs/storage";
import { createRouter, userProcedure } from "@/libs/trpc";
import { countDailyUse } from "@/modules/limits/daily-limits";
import { queueFile } from "./file-queue";
import { files } from "./file-tables";
import { isVideoTooLong, MAX_VIDEO_MINUTES } from "./read-youtube";
import { removeFile } from "./remove-file";
import { findYouTubeId } from "./youtube-link";
import { getYouTubeTitle } from "./youtube-title";

const MAX_FILE_SIZE_IN_BYTES = 10 * 1024 * 1024;

const MAX_FILES_PER_PERSON = 20;

const CONTENT_TYPES = { pdf: "application/pdf", text: "text/plain" };

const fileIdSchema = z.object({ fileId: z.uuid() });

export const fileRouter = createRouter({
  list: userProcedure.query(({ ctx }) =>
    database
      .select()
      .from(files)
      .where(eq(files.ownerId, ctx.userId))
      .orderBy(desc(files.createdAt)),
  ),

  /** Step 1 of an upload: the browser gets a URL and sends the file there. */
  startUpload: userProcedure
    .input(
      z.object({
        name: z.string().trim().min(1).max(200),
        type: z.enum(["pdf", "text"]),
        sizeInBytes: z
          .number()
          .int()
          .positive("This file is empty.")
          .max(MAX_FILE_SIZE_IN_BYTES, "This file is bigger than 10 MB."),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await checkLimits(ctx.userId, "files");

      const fileId = crypto.randomUUID();
      const storageKey = `${ctx.userId}/${fileId}`;

      await database.insert(files).values({
        id: fileId,
        ownerId: ctx.userId,
        name: input.name,
        type: input.type,
        storageKey,
      });
      const uploadUrl = await createUploadUrl({
        key: storageKey,
        contentType: CONTENT_TYPES[input.type],
        sizeInBytes: input.sizeInBytes,
      });
      return { fileId, uploadUrl };
    }),

  /** Step 2 of an upload: the file has arrived, so the worker can read it. */
  finishUpload: userProcedure
    .input(fileIdSchema)
    .mutation(async ({ ctx, input }) => {
      const file = await getFile(ctx.userId, input.fileId);
      if (file.type === "youtube" || !file.storageKey) {
        throw new TRPCError({ code: "BAD_REQUEST" });
      }

      await queueFile({
        ownerId: ctx.userId,
        fileId: file.id,
        fileName: file.name,
        source: { type: file.type, storageKey: file.storageKey },
      });
    }),

  addYouTubeVideo: userProcedure
    .input(z.object({ link: z.string().max(500) }))
    .mutation(async ({ ctx, input }) => {
      const videoId = findYouTubeId(input.link);
      if (!videoId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This is not a link to a YouTube video.",
        });
      }

      const title = await getYouTubeTitle(videoId);
      if (!title) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This video is private or doesn't exist.",
        });
      }

      await checkLimits(ctx.userId, "videos");
      if (await isVideoTooLong(videoId)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Recall reads videos of up to ${MAX_VIDEO_MINUTES} minutes.`,
        });
      }

      const fileId = crypto.randomUUID();
      await database.insert(files).values({
        id: fileId,
        ownerId: ctx.userId,
        name: title,
        type: "youtube",
        videoId,
      });
      await queueFile({
        ownerId: ctx.userId,
        fileId,
        fileName: title,
        source: { type: "youtube", videoId },
      });
      return { fileId };
    }),

  /** For showing the original PDF or text in the browser. */
  getDownloadUrl: userProcedure
    .input(fileIdSchema)
    .query(async ({ ctx, input }) => {
      const file = await getFile(ctx.userId, input.fileId);
      if (!file.storageKey) throw new TRPCError({ code: "BAD_REQUEST" });
      return createDownloadUrl(file.storageKey);
    }),

  delete: userProcedure.input(fileIdSchema).mutation(async ({ ctx, input }) => {
    await removeFile(await getFile(ctx.userId, input.fileId));
  }),
});

async function checkLimits(ownerId: string, type: "files" | "videos") {
  const fileCount = await database.$count(files, eq(files.ownerId, ownerId));
  const message =
    fileCount >= MAX_FILES_PER_PERSON
      ? `You have ${fileCount} files. Delete one to add another.`
      : await countDailyUse(ownerId, type);
  if (message) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message });
}

/** Files of other people are treated as if they didn't exist. */
async function getFile(ownerId: string, fileId: string) {
  const [file] = await database
    .select()
    .from(files)
    .where(and(eq(files.id, fileId), eq(files.ownerId, ownerId)));
  if (!file) throw new TRPCError({ code: "NOT_FOUND" });
  return file;
}

import { eq } from "drizzle-orm";
import { database } from "@/libs/database";
import { files } from "./file-tables";

type FileStatus = (typeof files.$inferSelect)["status"];

/** Returns false if the file was deleted in the meantime. */
export async function setFileStatus(fileId: string, status: FileStatus) {
  const updatedFiles = await database
    .update(files)
    .set({ status })
    .where(eq(files.id, fileId))
    .returning({ id: files.id });
  return updatedFiles.length > 0;
}

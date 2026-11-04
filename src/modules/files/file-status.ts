import { eq } from "drizzle-orm";
import { database } from "@/libs/database";
import { files } from "./file-tables";

type FileStatus = (typeof files.$inferSelect)["status"];

export async function setFileStatus(fileId: string, status: FileStatus) {
  await database.update(files).set({ status }).where(eq(files.id, fileId));
}

import { eq } from "drizzle-orm";
import { database } from "@/libs/database";
import { deleteFile } from "@/libs/storage";
import { deletePieces } from "@/modules/search/piece-store";
import { files } from "./file-tables";

/** Removes a file from the search, the storage and the database. */
export async function removeFile(file: typeof files.$inferSelect) {
  await deletePieces(file.id);
  if (file.storageKey) await deleteFile(file.storageKey);
  await database.delete(files).where(eq(files.id, file.id));
}

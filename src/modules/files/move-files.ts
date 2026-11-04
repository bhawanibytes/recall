import { eq } from "drizzle-orm";
import { database } from "@/libs/database";
import { changePieceOwner } from "@/modules/search/piece-store";
import { files } from "./file-tables";

/** Used when a visitor creates an account and wants to keep the files. */
export async function moveFiles(oldOwnerId: string, newOwnerId: string) {
  await changePieceOwner(oldOwnerId, newOwnerId);
  await database
    .update(files)
    .set({ ownerId: newOwnerId })
    .where(eq(files.ownerId, oldOwnerId));
}

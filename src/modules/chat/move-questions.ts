import { eq } from "drizzle-orm";
import { database } from "@/libs/database";
import { questions } from "./question-tables";

/** Used when a visitor creates an account and wants to keep the questions. */
export async function moveQuestions(oldOwnerId: string, newOwnerId: string) {
  await database
    .update(questions)
    .set({ ownerId: newOwnerId })
    .where(eq(questions.ownerId, oldOwnerId));
}

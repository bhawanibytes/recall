import { and, eq, lt } from "drizzle-orm";
import { database } from "@/libs/database";
import { user } from "@/modules/accounts/account-tables";
import { TRIAL_DAYS } from "@/modules/accounts/trial";
import { files } from "@/modules/files/file-tables";
import { removeFile } from "@/modules/files/remove-file";

const ONE_DAY = 24 * 60 * 60 * 1000;

export async function deleteOldData() {
  await deleteUnfinishedUploads();
  await deleteEndedTrials();
}

/** For example when somebody closed the page during an upload. */
async function deleteUnfinishedUploads() {
  const unfinishedFiles = await database
    .select()
    .from(files)
    .where(and(eq(files.status, "waiting"), lt(files.createdAt, daysAgo(1))));

  for (const file of unfinishedFiles) await removeFile(file);
}

/** Visitors without an account, and accounts that were never confirmed. */
async function deleteEndedTrials() {
  const visitors = await database
    .select({ id: user.id })
    .from(user)
    .where(
      and(
        eq(user.emailVerified, false),
        lt(user.createdAt, daysAgo(TRIAL_DAYS)),
      ),
    );

  for (const visitor of visitors) {
    const visitorFiles = await database
      .select()
      .from(files)
      .where(eq(files.ownerId, visitor.id));
    for (const file of visitorFiles) await removeFile(file);

    // The database deletes the questions and sessions together with the user
    await database.delete(user).where(eq(user.id, visitor.id));
  }
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * ONE_DAY);
}

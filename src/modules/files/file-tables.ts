import { index, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "@/modules/accounts/account-tables";

export const fileType = pgEnum("file_type", ["pdf", "text", "youtube"]);
export const fileStatus = pgEnum("file_status", ["waiting", "ready", "failed"]);

export const files = pgTable(
  "files",
  {
    id: text().primaryKey(),
    ownerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text().notNull(),
    type: fileType().notNull(),
    /** Where a PDF or text is stored. */
    storageKey: text(),
    /** The ID of a YouTube video. */
    videoId: text(),
    status: fileStatus().notNull().default("waiting"),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (table) => [index().on(table.ownerId)],
);

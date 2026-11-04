import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "@/modules/accounts/account-tables";
import type { ProvenSentence } from "@/modules/search/answer";

export const questions = pgTable(
  "questions",
  {
    id: text().primaryKey(),
    ownerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    question: text().notNull(),
    /** Empty if the files didn't contain the answer. */
    sentences: jsonb().$type<ProvenSentence[]>().notNull(),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (table) => [index().on(table.ownerId)],
);

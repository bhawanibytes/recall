import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { database } from "@/libs/database";
import { createRouter, userProcedure } from "@/libs/trpc";
import { questions } from "./question-tables";

const MAX_QUESTIONS_IN_LIST = 50;

export const questionRouter = createRouter({
  list: userProcedure.query(({ ctx }) =>
    database
      .select()
      .from(questions)
      .where(eq(questions.ownerId, ctx.userId))
      .orderBy(desc(questions.createdAt))
      .limit(MAX_QUESTIONS_IN_LIST),
  ),

  delete: userProcedure
    .input(z.object({ questionId: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      await database
        .delete(questions)
        .where(
          and(
            eq(questions.id, input.questionId),
            eq(questions.ownerId, ctx.userId),
          ),
        );
    }),
});

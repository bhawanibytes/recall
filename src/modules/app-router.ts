import { createRouter } from "@/libs/trpc";
import { questionRouter } from "./chat/question-router";
import { fileRouter } from "./files/file-router";

export const appRouter = createRouter({
  files: fileRouter,
  questions: questionRouter,
});

/** Gives the browser the types of all API functions. */
export type AppRouter = typeof appRouter;

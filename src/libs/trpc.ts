import { initTRPC, TRPCError } from "@trpc/server";
import { ZodError } from "zod";

/** What every API function knows about the visitor. */
type Context = { userId?: string };

const trpc = initTRPC.context<Context>().create({
  // Visitors see only the sentence of a failed check, not its details
  errorFormatter({ shape, error }) {
    if (!(error.cause instanceof ZodError)) return shape;
    return { ...shape, message: error.cause.issues[0]?.message ?? "" };
  },
});

export const createRouter = trpc.router;

/** An API function for signed-in people and visitors who try the app. */
export const userProcedure = trpc.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { userId: ctx.userId } });
});

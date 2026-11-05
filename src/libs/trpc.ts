import { initTRPC, TRPCError } from "@trpc/server";

/** What every API function knows about the visitor. */
type Context = { userId?: string };

const trpc = initTRPC.context<Context>().create();

export const createRouter = trpc.router;

/** An API function for signed-in people and visitors who try the app. */
export const userProcedure = trpc.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { userId: ctx.userId } });
});

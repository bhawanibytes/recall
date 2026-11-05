import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { getCurrentUserId } from "@/modules/accounts/current-user";
import { appRouter } from "@/modules/app-router";

function handleRequest(request: Request) {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: request,
    router: appRouter,
    createContext: async () => ({
      userId: await getCurrentUserId(request.headers),
    }),
  });
}

export { handleRequest as GET, handleRequest as POST };

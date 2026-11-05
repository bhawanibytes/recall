import { anonymousClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({ plugins: [anonymousClient()] });

/** Lets visitors add files and ask questions without an account. */
export async function startTrialIfNeeded() {
  const { data: session } = await authClient.getSession();
  if (!session) await authClient.signIn.anonymous();
}

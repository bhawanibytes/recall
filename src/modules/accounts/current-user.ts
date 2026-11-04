import { auth } from "./auth";

/** Returns the ID of the signed-in person or of a visitor without an account. */
export async function getCurrentUserId(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  return session?.user.id;
}

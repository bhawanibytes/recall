import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { authClient } from "@/libs/auth-client";

/** Visitors without an account can sign in to keep their files. */
export function AccountLine() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const hasAccount = session && !session.user.isAnonymous;

  async function signOut() {
    await authClient.signOut();
    // The next person must not see these files
    await queryClient.resetQueries();
  }

  if (!hasAccount) {
    return (
      <Link href="/sign-in" className="underline underline-offset-4">
        Sign in to keep your files
      </Link>
    );
  }
  return (
    <p>
      {session.user.email}{" "}
      <button
        type="button"
        onClick={signOut}
        className="ml-1 underline underline-offset-4"
      >
        Sign out
      </button>
    </p>
  );
}

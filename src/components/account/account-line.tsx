import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { authClient } from "@/libs/auth-client";
import { TRIAL_DAYS } from "@/modules/accounts/trial";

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
      <p>
        Your files stay for {TRIAL_DAYS} days.{" "}
        <Link href="/sign-in" className="underline underline-offset-4">
          Sign in to keep them
        </Link>
      </p>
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

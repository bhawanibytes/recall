"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authClient } from "@/libs/auth-client";
import { AccountForm, EMAIL_FIELD, PASSWORD_FIELD } from "./account-form";

export function SignInForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return (
    <AccountForm
      title="Welcome back"
      fields={[EMAIL_FIELD, PASSWORD_FIELD]}
      submitLabel="Sign in"
      links={[
        { href: "/sign-up", label: "Create an account" },
        { href: "/forgot-password", label: "Forgot your password?" },
      ]}
      onSubmit={async ({ email, password }) => {
        const { error } = await authClient.signIn.email({
          email,
          password,
          callbackURL: "/",
        });
        if (error?.code === "EMAIL_NOT_VERIFIED") {
          return "Please confirm your email address first. We sent you a new link.";
        }
        if (error) return error.message ?? "Signing in failed. Try again.";
        await queryClient.resetQueries();
        router.push("/");
      }}
    />
  );
}

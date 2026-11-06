"use client";

import { authClient } from "@/libs/auth-client";
import { AccountForm, EMAIL_FIELD } from "./account-form";

export function ForgotPasswordForm() {
  return (
    <AccountForm
      title="Forgot your password?"
      fields={[EMAIL_FIELD]}
      submitLabel="Send me a link"
      successMessage="If there is an account with this address, you will get an email with a link."
      links={[{ href: "/sign-in", label: "Back to sign in" }]}
      onSubmit={async ({ email }) => {
        const { error } = await authClient.requestPasswordReset({
          email,
          redirectTo: "/new-password",
        });
        if (error) return error.message ?? "That didn’t work. Try again.";
      }}
    />
  );
}

"use client";

import { authClient } from "@/libs/auth-client";
import { AccountForm, NEW_PASSWORD_FIELD } from "./account-form";

export function NewPasswordForm() {
  return (
    <AccountForm
      title="Choose a new password"
      fields={[NEW_PASSWORD_FIELD]}
      submitLabel="Save password"
      successMessage="Your new password is saved."
      links={[{ href: "/sign-in", label: "Sign in" }]}
      onSubmit={async ({ password }) => {
        // The link in the email contains the token
        const token = new URLSearchParams(window.location.search).get("token");
        if (!token)
          return "This link is not valid any more. Ask for a new one.";

        const { error } = await authClient.resetPassword({
          newPassword: password,
          token,
        });
        if (error) return "This link is not valid any more. Ask for a new one.";
      }}
    />
  );
}

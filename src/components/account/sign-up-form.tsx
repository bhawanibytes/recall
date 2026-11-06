"use client";

import { authClient } from "@/libs/auth-client";
import { AccountForm, EMAIL_FIELD, NEW_PASSWORD_FIELD } from "./account-form";

export function SignUpForm() {
  return (
    <AccountForm
      title="Keep your files"
      fields={[
        EMAIL_FIELD,
        { ...NEW_PASSWORD_FIELD, label: "Password, at least 8 characters" },
      ]}
      submitLabel="Create account"
      successMessage="Almost done. Open the link in the email we sent you. Your files and questions come along."
      links={[{ href: "/sign-in", label: "I already have an account" }]}
      onSubmit={async ({ email, password }) => {
        const { error } = await authClient.signUp.email({
          name: email,
          email,
          password,
          callbackURL: "/",
        });
        if (error) return error.message ?? "Signing up failed. Try again.";
      }}
    />
  );
}

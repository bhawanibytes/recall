"use client";

import Link from "next/link";
import { useState } from "react";

type Field = {
  name: "email" | "password";
  label: string;
  autoComplete: "email" | "current-password" | "new-password";
};

export const EMAIL_FIELD: Field = {
  name: "email",
  label: "Email",
  autoComplete: "email",
};
export const PASSWORD_FIELD: Field = {
  name: "password",
  label: "Password",
  autoComplete: "current-password",
};
export const NEW_PASSWORD_FIELD: Field = {
  name: "password",
  label: "New password, at least 8 characters",
  autoComplete: "new-password",
};

type AccountFormProps = {
  title: string;
  fields: Field[];
  submitLabel: string;
  /** Returns an error, or nothing if it worked. */
  onSubmit: (values: {
    email: string;
    password: string;
  }) => Promise<string | undefined>;
  /** Shown instead of the form after it worked. */
  successMessage?: string;
  links?: { href: string; label: string }[];
};

/** The page for signing in, signing up and choosing a new password. */
export function AccountForm({
  title,
  fields,
  submitLabel,
  onSubmit,
  successMessage,
  links = [],
}: AccountFormProps) {
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<"editing" | "sending" | "done">(
    "editing",
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(undefined);
    setStatus("sending");

    const newError = await onSubmit({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    setError(newError);
    setStatus(newError ? "editing" : "done");
  }

  return (
    <main className="h-dvh p-2.5 max-md:p-0">
      <div className="flex h-full flex-col overflow-y-auto rounded-[26px] bg-table px-6 py-4 max-md:rounded-none">
        <Link
          href="/"
          className="font-display text-xl font-semibold tracking-tight"
        >
          Recall
        </Link>

        <div className="m-auto w-full max-w-90 py-8">
          <h1 className="mb-5 font-display text-4xl font-semibold tracking-tight">
            {title}
          </h1>

          {status === "done" && successMessage ? (
            <p role="status">{successMessage}</p>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-3.5">
              {fields.map(({ name, label, autoComplete }) => (
                <label key={name} className="flex flex-col gap-1.5">
                  {label}
                  <input
                    name={name}
                    type={name}
                    autoComplete={autoComplete}
                    minLength={autoComplete === "new-password" ? 8 : undefined}
                    required
                    className="rounded-xl bg-card px-4 py-2.5"
                  />
                </label>
              ))}
              {error && <p role="alert">{error}</p>}
              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-1 rounded-xl bg-ink py-2.5 font-medium text-ink-inverted transition active:scale-98 disabled:opacity-60"
              >
                {submitLabel}
              </button>
            </form>
          )}

          <nav className="mt-5 flex justify-between gap-4">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="underline underline-offset-4"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}

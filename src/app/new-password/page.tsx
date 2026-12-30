import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/account/new-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false },
};

export default function NewPasswordPage() {
  return <NewPasswordForm />;
}

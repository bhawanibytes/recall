import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/account/forgot-password-form";

export const metadata: Metadata = { title: "Forgot your password? | Recall" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

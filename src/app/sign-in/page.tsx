import type { Metadata } from "next";
import { SignInForm } from "@/components/account/sign-in-form";

export const metadata: Metadata = { title: "Sign in | Recall" };

export default function SignInPage() {
  return <SignInForm />;
}

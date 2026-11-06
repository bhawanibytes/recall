import type { Metadata } from "next";
import { SignUpForm } from "@/components/account/sign-up-form";

export const metadata: Metadata = { title: "Create an account | Recall" };

export default function SignUpPage() {
  return <SignUpForm />;
}

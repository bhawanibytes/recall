import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Recall" };

export default function NotFoundPage() {
  return (
    <main className="h-dvh p-2.5 max-md:p-0">
      <div className="flex h-full flex-col items-center justify-center gap-4 rounded-[26px] bg-table px-6 text-center max-md:rounded-none">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          This page doesn’t exist
        </h1>
        <Link href="/" className="underline underline-offset-4">
          Back to your files
        </Link>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Recall: ask your files, see the proof",
  description:
    "Ask your documents and videos a question. Every sentence of the answer shows the page or the second it comes from.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

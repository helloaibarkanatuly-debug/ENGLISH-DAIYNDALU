import type { Metadata } from "next";
import kk from "../../../messages/kk.json";
import "../globals.css";

export const metadata: Metadata = {
  title: kk.meta.title,
  description: kk.meta.description,
};

export default function RedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kk">
      <body className="flex min-h-screen items-center justify-center antialiased">{children}</body>
    </html>
  );
}

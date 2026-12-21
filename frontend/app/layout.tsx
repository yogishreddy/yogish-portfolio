import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yogish Reddy Dwarampudi | Applied AI & Cloud Engineering",
  description:
    "Yogish Reddy Dwarampudi supports Jenkins and AWS build infrastructure at Accenture. Explore RecoverAI, his cited portfolio assistant and RedLine.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

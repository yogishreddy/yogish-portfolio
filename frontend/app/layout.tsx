import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yogish Reddy Dwarampudi | DevOps & AI Engineer",
  description:
    "CloudBees CI and Jenkins platform experience at Accenture, Python automation, and AI projects. Explore Yogishâ€™s work or ask his portfolio assistant.",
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

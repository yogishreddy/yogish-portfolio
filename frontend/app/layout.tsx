import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yogish Reddy Dwarampudi | DevOps & AI Engineer",
  description:
    "Yogish Reddy Dwarampudi supports Jenkins and AWS build infrastructure at Accenture. Explore his Python automation work and independent AI projects.",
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

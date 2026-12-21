import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://yogishreddyportfolio.onrender.com/"),
  authors: [{ name: "Yogish Reddy Dwarampudi" }],
  alternates: { canonical: "/" },
  keywords: ["AI Engineer", "Bengaluru", "LangGraph", "RAG", "Python", "MLOps", "AWS"],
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

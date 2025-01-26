import type { Metadata } from "next";
import { Sofia_Sans_Semi_Condensed } from "next/font/google";
import "./globals.css";
import ClientWrapper from "@/components/ClientWrapper";

const sofiaSans = Sofia_Sans_Semi_Condensed({ subsets: ["cyrillic", "latin"] });

export const metadata: Metadata = {
  title: "Mining Charts",
  description: "Mining charts upload",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={sofiaSans.className}>
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  );
}

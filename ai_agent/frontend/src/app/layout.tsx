import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { defaultLocale } from "@/i18n";

const outfit = Outfit({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI App Generator",
  description: "Next-generation AI application builder",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={defaultLocale} suppressHydrationWarning>
      <body className={outfit.className}>{children}</body>
    </html>
  );
}

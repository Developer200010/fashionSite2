import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PersistentMobileNav } from "@/components/PersistentMobileNav";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "SOLÈNE — Curated Fashion & Affiliate Boutique",
  description:
    "Curated women, men, and kids wardrobe essentials from our partner boutiques.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FBF9F6] text-[#231D1A] font-sans selection:bg-[#93452B]/15 selection:text-[#93452B]">
        {children}
        <PersistentMobileNav />
      </body>
    </html>
  );
}

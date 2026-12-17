import type { Metadata } from "next";
import { Inter, Merriweather, Poppins } from "next/font/google";
import "./globals.css";
import { PersistentMobileNav } from "@/components/PersistentMobileNav";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-merriweather",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "SOLÈNE LUXE — Curated Fashion & Affiliate Boutique",
  description:
    "Curated women, men, and kids luxury wardrobe essentials from our partner boutiques.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="nike-volt" className={`${inter.variable} ${merriweather.variable} ${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0D0D0D] text-white font-sans selection:bg-[#C89F5D]/25 selection:text-[#E5C68D]">
        {children}
        <PersistentMobileNav />
        <ThemeSwitcher />
      </body>
    </html>
  );
}

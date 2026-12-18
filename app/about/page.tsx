import type { Metadata } from "next";
import { AboutView } from "@/components/AboutView";

export const metadata: Metadata = {
  title: "About Us — SOLÈNE LUXE",
  description:
    "Discover Solène Luxe: our story since 2019, curated fashion collections across Women, Men, Kids, and Accessories, and our trusted global partner houses.",
};

export default function AboutPage() {
  return <AboutView />;
}

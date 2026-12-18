"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Globe,
  Layers,
} from "lucide-react";

const MILESTONES = [
  {
    year: "2019",
    title: "Founded & Stabilized",
    desc: "Solène Luxe launched as an independent editorial fashion house, establishing direct partnerships with European tailoring and leather-goods ateliers.",
  },
  {
    year: "2021",
    title: "Global Partner Expansion",
    desc: "Expanded our curated network across London, Paris, Stockholm, and New York—adding dedicated Menswear, Accessories, and Junior Heritage lines.",
  },
  {
    year: "2023",
    title: "AI & Visual Discovery",
    desc: "Introduced conversational AI styling and visual photo matching so shoppers can find exact silhouettes from any inspiration image.",
  },
  {
    year: "2026",
    title: "140+ Verified Ateliers",
    desc: "Today, Solène Luxe curates seasonal edits across Women, Men, Kids, and Fine Accessories with direct checkout at trusted partner houses.",
  },
];

const DEAL_CATEGORIES = [
  {
    title: "Women's",
    href: "/shop/women",
    image: "/search2/women.jpg",
  },
  {
    title: "Men's",
    href: "/shop/men",
    image: "/search2/men.jpg",
  },
  {
    title: "Kids",
    href: "/shop/kids",
    image: "/search2/kid.jpg",
  },
];

const TRUSTED_PARTNERS = [
  {
    name: "Awin",
    logo: "/partners/awin.svg",
    href: "https://www.awin.com",
  },
  {
    name: "Rakuten Advertising",
    logo: "/partners/rakuten.svg",
    href: "https://rakutenadvertising.com",
  },
  {
    name: "CJ Affiliate",
    logo: "/partners/cj.svg",
    href: "https://www.cj.com",
  },
  {
    name: "impact.com",
    logo: "/partners/impact.svg",
    href: "https://impact.com",
  },
];

export function AboutView() {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = pageRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.from(".about-hero-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.from(".about-milestone", {
        y: 28,
        opacity: 0,
        stagger: 0.12,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about-milestones-grid",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".about-deal-card", {
        y: 30,
        opacity: 0,
        stagger: 0.1,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about-deals-grid",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".about-guarantee", {
        y: 22,
        opacity: 0,
        stagger: 0.1,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".about-guarantees-grid",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".about-partner-logo", {
        y: 16,
        stagger: 0.08,
        duration: 0.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".about-partners-row",
          start: "top 92%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={pageRef}
      className="min-h-screen flex flex-col bg-[#0D0D0D] text-white pb-16 lg:pb-0"
    >
      {/* Top Navbar (Matches Homepage Font Size & Layout) */}
      <header className="sticky top-0 z-30 bg-[#0A0A0A] border-b border-[#222222] font-poppins">
        <div className="w-full px-5 sm:px-10 h-[76px] flex items-center justify-between gap-6 whitespace-nowrap">
          <div className="flex items-center gap-10 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 text-white">
              <span
                className="text-[#C89F5D] text-2xl leading-none"
                aria-hidden="true"
              >
                ✦
              </span>
              <span className="text-2xl sm:text-[26px] font-semibold tracking-[0.18em] uppercase">
                SOLÈNE <span className="font-normal text-[#C89F5D]">LUXE</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-8 text-base font-medium text-[#E5E5E5]">
              <Link href="/shop/women" className="hover:text-[#C89F5D] transition-colors">
                Women
              </Link>
              <Link href="/shop/men" className="hover:text-[#C89F5D] transition-colors">
                Men
              </Link>
              <Link href="/shop/kids" className="hover:text-[#C89F5D] transition-colors">
                Kids
              </Link>
              <Link href="/products" className="hover:text-[#C89F5D] transition-colors">
                All
              </Link>
              <Link
                href="/about"
                className="text-[#C89F5D] font-semibold transition-colors"
              >
                About Us
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/products"
              className="hero-cta-dark inline-flex items-center gap-2 bg-[#111111] border border-[#111111] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90 transition-opacity"
            >
              <span>Shop All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* 1. Storytelling: Who We Are & When We Established */}
      <section className="w-full py-16 sm:py-20 px-5 sm:px-10 border-b border-[#222222]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <p className="about-hero-reveal text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              Our Story · Since 2019
            </p>
            <h1 className="about-hero-reveal mt-2 text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.1]">
              A Modern Fashion House Built on Curation &amp; Trust
            </h1>
            <p className="about-hero-reveal mt-4 text-sm text-[#A3A3A3] leading-relaxed">
              Founded and stabilized in 2019, Solène Luxe was created to bridge timeless European craftsmanship with effortless modern discovery. Rather than overwhelming shoppers with endless clutter, we hand-select enduring silhouettes from verified partner houses and pair them with AI styling and visual search.
            </p>

            <div className="about-hero-reveal mt-8 grid grid-cols-3 gap-4 border-t border-[#242424] pt-6">
              <div>
                <p className="text-2xl sm:text-3xl font-semibold text-white">2019</p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3] mt-1">
                  Established
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-semibold text-white">140+</p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3] mt-1">
                  Partner Houses
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-semibold text-white">100%</p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3] mt-1">
                  Verified Direct
                </p>
              </div>
            </div>
          </div>

          {/* Timeline Milestones */}
          <div className="about-milestones-grid lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {MILESTONES.map((item) => (
              <div
                key={item.year}
                className="about-milestone bg-[#141414] border border-[#242424] p-6 flex flex-col justify-between gap-4"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C89F5D]">
                  {item.year}
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-white">{item.title}</h2>
                  <p className="mt-2 text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. What We Deal With */}
      <section className="w-full py-16 px-5 sm:px-10 border-b border-[#222222]">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
                Our Collections
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                What We Deal With
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D]"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="about-deals-grid grid grid-cols-1 sm:grid-cols-3 gap-6">
            {DEAL_CATEGORIES.map((cat) => (
              <Link
                key={cat.title}
                href={cat.href}
                className="about-deal-card group bg-[#141414] border border-[#242424] overflow-hidden flex flex-col transition-colors hover:border-[#C89F5D]/60"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#181818]">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-white">
                    {cat.title}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C89F5D] shrink-0">
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Standard Luxury Guarantees */}
          <div className="about-guarantees-grid mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="about-guarantee bg-[#141414] border border-[#242424] p-5 flex items-start gap-4">
              <Sparkles className="w-5 h-5 text-[#C89F5D] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-white">
                  AI &amp; Visual Curation
                </h4>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  Instant style matching by text prompt or reference photograph.
                </p>
              </div>
            </div>
            <div className="about-guarantee bg-[#141414] border border-[#242424] p-5 flex items-start gap-4">
              <ShieldCheck className="w-5 h-5 text-[#C89F5D] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Verified Partner Checkout
                </h4>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  Every piece links directly to authorized luxury boutiques.
                </p>
              </div>
            </div>
            <div className="about-guarantee bg-[#141414] border border-[#242424] p-5 flex items-start gap-4">
              <Layers className="w-5 h-5 text-[#C89F5D] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Wishlist Price Comparison
                </h4>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  Save pieces and compare partner pricing in one side panel.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trusted Partners — Logos Only (No Cards, Direct Partner Links) */}
      <section className="w-full py-16 px-5 sm:px-10">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
                Global Network
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Our Trusted Partners
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[#A3A3A3]">
              <Globe className="w-4 h-4 text-[#C89F5D]" />
              <span>Authorized Affiliate &amp; Retail Networks</span>
            </div>
          </div>

          <div className="about-partners-row grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 py-6">
            {TRUSTED_PARTNERS.map((partner) => (
              <a
                key={partner.name}
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                title={`Visit ${partner.name}`}
                aria-label={`Visit ${partner.name}`}
                className="about-partner-logo group w-full h-24 sm:h-28 bg-white border border-[#D4D4D4] hover:border-[#111111] flex items-center justify-center px-8 transition-all duration-300 hover:shadow-md"
              >
                <img
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  className="max-h-10 sm:max-h-11 w-auto max-w-[180px] object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </a>
            ))}
          </div>

          {/* Closing CTA */}
          <div className="mt-14 bg-[#141414] border border-[#242424] p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold text-white">
                Ready to explore the complete Solène Luxe edit?
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#A3A3A3]">
                Discover curated pieces across Women, Men, Kids, and Fine Accessories.
              </p>
            </div>
            <Link
              href="/products"
              className="hero-cta-dark inline-flex items-center gap-2.5 bg-[#111111] border border-[#111111] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90 transition-opacity shrink-0"
            >
              <span>Explore All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

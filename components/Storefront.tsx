"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Mail,
  ExternalLink,
  Sparkles,
  Camera,
} from "lucide-react";
import type { Product, CartItem, CategorySlug } from "@/lib/types";
import { BotanicalSprig } from "./CategoryIcons";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";

interface StorefrontProps {
  initialProducts: Product[];
}

const ANNOUNCEMENTS = [
  "FREE SHIPPING ON ORDERS OVER $150   |   EASY RETURNS   |   WORLDWIDE DELIVERY",
  "CURATED PARTNER BOUTIQUES   |   AUTHENTICATED LUXURY   |   NEW WINTER EDIT",
  "15% OFF YOUR FIRST PARTNER ORDER WITH CODE SOLENE15",
];

const HERO_SLIDES = [
  {
    image: "/images/hero-editorial.jpg",
    isLandscape: true,
    eyebrow: "NEW COLLECTION",
    titleTop: "Elegance",
    titleItalic: "Redefined",
    subtitle:
      "Modern silhouettes. Luxurious fabrics. Designed for every unforgettable moment.",
    cta: "SHOP THE COLLECTION",
    badgeTop: "SPRING",
    badgeMid: "SUMMER",
    badgeYear: "'24",
    filter: "all" as CategorySlug,
  },
  {
    image: "/images/hero-knit-hd.jpg",
    isLandscape: true,
    eyebrow: "WINTER CURATION",
    titleTop: "Warmth",
    titleItalic: "Tailored",
    subtitle:
      "Double-faced wool coats, ribbed cashmere, and artisanal leather boots from our partners.",
    cta: "EXPLORE WINTER EDIT",
    badgeTop: "AUTUMN",
    badgeMid: "WINTER",
    badgeYear: "'26",
    filter: "new-in" as CategorySlug,
  },
  {
    image: "/images/hero-shop-hd.jpg",
    isLandscape: true,
    eyebrow: "WOMEN · MEN · KIDS",
    titleTop: "Curated",
    titleItalic: "Wardrobe",
    subtitle:
      "Handpicked essentials from global partner boutiques for the whole family.",
    cta: "VIEW TOP PRODUCTS",
    badgeTop: "CURATED",
    badgeMid: "BOUTIQUE",
    badgeYear: "'26",
    filter: "all" as CategorySlug,
  },
];

const AUDIENCE_CARDS = [
  {
    slug: "women",
    title: "Women",
    subtitle: "Dresses, tailoring, bags & footwear",
    image: "/images/promo-timeless.jpg",
    href: "/shop/women",
  },
  {
    slug: "men",
    title: "Men",
    subtitle: "Overcoats, shirts & modern classics",
    image: "/images/audience-men.jpg",
    href: "/shop/men",
  },
  {
    slug: "kids",
    title: "Kids",
    subtitle: "Soft knits, heritage jackets & essentials",
    image: "/images/audience-kids.jpg",
    href: "/shop/kids",
  },
];

const CATEGORIES: {
  id: CategorySlug;
  label: string;
  image: string;
}[] = [
  { id: "dresses", label: "DRESSES", image: "/images/prod-pleated-midi.jpg" },
  { id: "tops", label: "TOPS", image: "/images/prod-silk-blouse.jpg" },
  { id: "bottoms", label: "BOTTOMS", image: "/images/cat-bottoms.jpg" },
  { id: "bags", label: "BAGS", image: "/images/prod-leather-bag.jpg" },
  { id: "shoes", label: "SHOES", image: "/images/prod-strappy-heels.jpg" },
  { id: "accessories", label: "ACCESSORIES", image: "/images/prod-gold-earrings.jpg" },
  { id: "new-in", label: "NEW IN", image: "/images/prod-wool-coat.jpg" },
  { id: "sale", label: "SALE", image: "/images/prod-cashmere-knit.jpg" },
];

const TESTIMONIALS = [
  {
    quote:
      "Solène is my go-to for elevated essentials. The quality, fit, and attention to detail are unmatched.",
    name: "SARAH L.",
    initials: "SL",
  },
  {
    quote:
      "Every piece feels so luxurious and timeless. I always receive compliments when I wear pieces from the edit.",
    name: "EMILY R.",
    initials: "ER",
  },
  {
    quote:
      "Beautiful designs and seamless partner checkout. Solène truly understands understated elegance.",
    name: "JESSICA M.",
    initials: "JM",
  },
];

export function Storefront({ initialProducts }: StorefrontProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [heroIdx, setHeroIdx] = useState(0);
  const [promoIdx, setPromoIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<CategorySlug>("all");
  const [showAllProducts, setShowAllProducts] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  // 3-second hero & promo carousel timers
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
      setPromoIdx((prev) => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Hydrate cart & wishlist from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("solene_cart");
      const savedWish = localStorage.getItem("solene_wishlist");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("solene_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("solene_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (product: Product, color: string, size: string) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.selectedColor === color &&
          item.selectedSize === size
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id &&
          item.selectedColor === color &&
          item.selectedSize === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, selectedColor: color, selectedSize: size }];
    });
  };

  const handleUpdateQty = (
    productId: string,
    color: string,
    size: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId &&
          item.selectedColor === color &&
          item.selectedSize === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedColor === color &&
            item.selectedSize === size
          )
      )
    );
  };

  const handleTrackAffiliateClick = (product: Product) => {
    window.open(product.affiliateUrl, "_blank", "noopener,noreferrer");
    fetch(`/api/products/${product.id}`, { method: "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.product) {
          setProducts((prev) =>
            prev.map((p) => (p.id === product.id ? data.product : p))
          );
        }
      })
      .catch(() => {});
  };

  const displayedProducts = useMemo(() => {
    let list = products;
    if (wishlistOnly) {
      list = list.filter((p) => wishlist.includes(p.id));
    }
    if (activeCategory !== "all") {
      if (activeCategory === "new-in") {
        list = list.filter((p) => p.isNew);
      } else if (activeCategory === "sale") {
        list = list.filter(
          (p) => p.isSale || (p.originalPrice && p.originalPrice > p.price)
        );
      } else {
        list = list.filter((p) => p.category === activeCategory);
      }
      return list;
    }
    if (!showAllProducts && !wishlistOnly) {
      const best = list.filter((p) => p.isBestSeller);
      return best.length >= 4 ? best.slice(0, 4) : list.slice(0, 4);
    }
    return list;
  }, [products, activeCategory, showAllProducts, wishlistOnly, wishlist]);

  const topProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
      .slice(0, 4);
  }, [products]);

  const scrollToCatalog = (cat: CategorySlug) => {
    setWishlistOnly(false);
    setActiveCategory(cat);
    const el = document.getElementById("catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const currentHero = HERO_SLIDES[heroIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F6] text-[#231D1A] pb-16 lg:pb-0">
      {/* 1. Top Announcement Bar */}
      <div className="bg-[#93452B] text-white text-[10px] sm:text-[11px] tracking-[0.18em] uppercase">
        <div className="mx-auto max-w-[1360px] flex items-center justify-between px-4 sm:px-8 h-9">
          <button
            type="button"
            onClick={() =>
              setAnnouncementIdx(
                (prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length
              )
            }
            aria-label="Previous announcement"
            className="p-1 opacity-80 hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <p className="truncate text-center px-2">
            + &nbsp; {ANNOUNCEMENTS[announcementIdx]} &nbsp; +
          </p>
          <button
            type="button"
            onClick={() =>
              setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length)
            }
            aria-label="Next announcement"
            className="p-1 opacity-80 hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Main Header (Single Line; Mobile: Logo Centered Only) */}
      <header className="sticky top-0 z-30 bg-[#FBF9F6] border-b border-[#EDE6DF]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-8 h-16 flex items-center justify-center lg:justify-between gap-4 whitespace-nowrap">
          {/* Left Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-4 text-[11px] tracking-[0.12em] uppercase text-[#3D3530] shrink-0">
            {[
              { label: "NEW IN", href: "/category/new-in" },
              { label: "SHOP", href: "/shop/women" },
              { label: "DRESSES", href: "/category/dresses" },
              { label: "CLOTHING", href: "/category/tops" },
              { label: "BAGS", href: "/category/bags" },
              { label: "SHOES", href: "/category/shoes" },
              { label: "ACCESSORIES", href: "/category/accessories" },
              { label: "SALE", href: "/category/sale" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="hover:text-[#93452B] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Center Brand Logo (Single Line) */}
          <button
            type="button"
            onClick={() => {
              setWishlistOnly(false);
              setActiveCategory("all");
              setShowAllProducts(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 text-center shrink-0"
          >
            <span className="text-xl sm:text-2xl font-semibold tracking-[0.18em] text-[#231D1A] leading-none">
              SOLÈNE
            </span>
          </button>

          {/* Right Utility Icons (Desktop Only) */}
          <div className="hidden lg:flex items-center gap-4 sm:gap-5 text-[#3D3530]">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search, AI Stylist & Visual Search"
              title="Search, AI Stylist & Image Search"
              className="hidden lg:inline-flex items-center gap-1.5 hover:text-[#93452B] transition-colors"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.5]" />
            </button>

            <Link
              href="/account"
              title="Sign In / Profile"
              aria-label="Sign In / Profile"
              className="hover:text-[#93452B] transition-colors"
            >
              <User className="w-[18px] h-[18px] stroke-[1.5]" />
            </Link>

            <button
              type="button"
              onClick={() => {
                setWishlistOnly((prev) => !prev);
                const el = document.getElementById("catalog-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Wishlist"
              title="Saved Items"
              className={`relative hover:text-[#93452B] transition-colors ${
                wishlistOnly ? "text-[#93452B]" : ""
              }`}
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#231D1A] text-[9px] text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open bag"
              className="relative hover:text-[#93452B] transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
              <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#93452B] text-[9px] font-medium text-white">
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Hero Banner (Full-bleed edge-to-edge, 3-image carousel, 3-second timer, no italic) */}
      <section className="relative w-full bg-[#E8DFD5] overflow-hidden">
        <div className="relative w-full min-h-[520px] sm:min-h-[600px] flex items-center">
          {/* Background Editorial Images (All 3 wide landscape fashion banners, no hazy overlay) */}
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.image}
              className={`absolute inset-0 transition-opacity duration-500 ${
                heroIdx === idx ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <img
                src={slide.image}
                alt={`Solène ${slide.titleTop} ${slide.titleItalic}`}
                className={`h-full w-full object-cover contrast-[1.06] ${
                  idx === 0 ? "object-top" : "object-center"
                }`}
              />
            </div>
          ))}

          {/* Left Copy */}
          <div className="relative z-10 max-w-3xl px-6 sm:px-14 lg:px-20 py-16">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] mb-3 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]">
              {currentHero.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] sm:whitespace-nowrap text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
              {currentHero.titleTop}{" "}
              <span className="text-white font-semibold">
                {currentHero.titleItalic}
              </span>
            </h1>
            <p className="mt-5 text-sm sm:text-[15px] leading-relaxed max-w-sm text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
              {currentHero.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToCatalog(currentHero.filter)}
                className="bg-[#93452B] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white hover:bg-[#7A3721] transition-colors"
              >
                {currentHero.cta}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 border border-[#231D1A]/30 bg-[#FBF9F6]/80 px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-[#231D1A] hover:border-[#93452B] hover:text-[#93452B] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#93452B]" />
                <span>AI &amp; Visual Search</span>
                <Camera className="w-3.5 h-3.5 text-[#6E625B]" />
              </button>
            </div>
          </div>

          {/* Right Circular Seasonal Stamp */}
          <div className="hidden md:flex absolute right-10 lg:right-16 top-16 h-24 w-24 rounded-full border border-white/75 items-center justify-center text-center text-white">
            <div className="leading-tight">
              <span className="block text-[9px] tracking-[0.2em] uppercase">
                {currentHero.badgeTop}
              </span>
              <span className="block text-[9px] tracking-[0.2em] uppercase">
                {currentHero.badgeMid}
              </span>
              <span className="block font-serif text-lg mt-0.5">
                {currentHero.badgeYear}
              </span>
            </div>
          </div>

          {/* Bottom Carousel Dots */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setHeroIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  heroIdx === idx
                    ? "w-2.5 bg-[#93452B]"
                    : "w-2 bg-white/80 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. What You Are Searching For (Women / Men / Kids) */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pt-14 pb-6">
        <div className="text-center mb-9">
          <h2 className="text-xl sm:text-2xl font-medium tracking-[0.08em] uppercase text-[#231D1A]">
            WHAT YOU ARE SEARCHING FOR
          </h2>
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#93452B]" />
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
          {AUDIENCE_CARDS.map((card) => (
            <Link
              key={card.slug}
              href={card.href}
              className="group relative aspect-[3/4] overflow-hidden bg-[#EFEAE4] border border-[#EDE6DF] block"
            >
              <img
                src={card.image}
                alt={`${card.title} Collection`}
                className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-6 text-white">
                <p className="hidden sm:block text-[10px] uppercase tracking-[0.18em] text-white/80 mb-1">
                  Explore Collection
                </p>
                <h3 className="text-sm sm:text-2xl font-medium tracking-wide">
                  {card.title}
                </h3>
                <p className="hidden sm:block text-xs text-white/85 mt-1">
                  {card.subtitle}
                </p>
                <span className="mt-1 sm:mt-3 inline-block border-b border-white/70 pb-0.5 text-[9px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] group-hover:border-white">
                  Shop {card.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4b. Dual Feature Cards (Sale & New Arrivals) */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pt-4 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left Card: Seasonal Sale -> /category/sale */}
          <Link
            href="/category/sale"
            className="group relative flex items-center overflow-hidden rounded-xl bg-[#EFE6DC] border border-[#E5DACF] min-h-[210px] sm:min-h-[235px] transition-shadow duration-200 hover:shadow-md"
          >
            <div className="relative z-10 w-[56%] p-6 sm:p-8">
              <span className="inline-block rounded-full bg-white/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#93452B]">
                Seasonal Sale
              </span>
              <h3 className="mt-3 text-2xl sm:text-[28px] font-semibold leading-tight text-[#231D1A]">
                Up to 50% Off
              </h3>
              <p className="mt-1.5 text-xs text-[#5C5049]">
                On selected partner pieces
              </p>
              <span className="mt-5 inline-block rounded-md bg-[#231D1A] px-5 py-2.5 text-[11px] font-medium text-white group-hover:bg-[#93452B] transition-colors">
                Shop Now
              </span>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-[48%] overflow-hidden">
              <img
                src="/images/prod-leather-bag.jpg"
                alt="Seasonal Sale Handbags"
                className="h-full w-full object-cover contrast-[1.06] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
            </div>
          </Link>

          {/* Right Card: New Arrivals -> /category/new-in */}
          <Link
            href="/category/new-in"
            className="group relative flex items-center overflow-hidden rounded-xl bg-[#EFE6DC] border border-[#E5DACF] min-h-[210px] sm:min-h-[235px] transition-shadow duration-200 hover:shadow-md"
          >
            <div className="relative z-10 w-[56%] p-6 sm:p-8">
              <span className="inline-block rounded-full bg-white/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#93452B]">
                New Arrivals
              </span>
              <h3 className="mt-3 text-2xl sm:text-[28px] font-semibold leading-tight text-[#231D1A]">
                Discover The Latest Trends
              </h3>
              <p className="mt-1.5 text-xs text-[#5C5049]">
                Fresh seasonal edits &amp; accessories
              </p>
              <span className="mt-5 inline-block rounded-md bg-[#231D1A] px-5 py-2.5 text-[11px] font-medium text-white group-hover:bg-[#93452B] transition-colors">
                Explore Now
              </span>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-[48%] overflow-hidden">
              <img
                src="/images/prod-w-acc-3.jpg"
                alt="Discover The Latest Trends"
                className="h-full w-full object-cover object-top contrast-[1.06] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* 5. Shop By Category */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pt-10 pb-10">
        <div className="text-center mb-9">
          <h2 className="font-serif text-2xl sm:text-[28px] tracking-[0.1em] uppercase text-[#231D1A]">
            SHOP BY CATEGORY
          </h2>
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#93452B]" />
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-6 justify-items-center">
          {CATEGORIES.map(({ id, label, image }) => (
            <Link
              key={id}
              href={`/category/${id}`}
              className="group flex flex-col items-center gap-3 text-center"
            >
              <div className="relative h-24 w-24 sm:h-28 sm:w-28 lg:h-[124px] lg:w-[124px] rounded-full overflow-hidden border-2 border-[#E4D9CE] group-hover:border-[#93452B] group-hover:shadow-md transition-all duration-200 shadow-sm">
                <img
                  src={image}
                  alt={label}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </div>
              <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[#231D1A] group-hover:text-[#93452B] transition-colors">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 5b. Editorial Dual Split Banner (Men's & Women's Collections) */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 overflow-hidden">
          {/* Left Panel: Men's Collection */}
          <Link
            href="/shop/men"
            className="group relative bg-[#161311] text-white min-h-[240px] sm:min-h-[260px] grid grid-cols-12 items-center overflow-hidden"
          >
            <div className="col-span-5 h-full relative overflow-hidden">
              <img
                src="/images/prod-men-shirt.jpg"
                alt="Crafted Menswear Collection"
                className="h-full w-full object-cover contrast-[1.08] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
            </div>
            <div className="col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <h3 className="text-xl sm:text-2xl font-medium uppercase tracking-[0.06em] leading-snug text-white">
                CRAFTED FOR WHAT&apos;S NEXT
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/75 max-w-[280px]">
                Curated menswear staples from boardrooms to city evenings.
              </p>
              <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#B88346] px-5 py-2 text-[11px] font-medium text-white group-hover:bg-[#93452B] transition-colors">
                <span>Explore Men&apos;s Collection</span>
                <span aria-hidden="true">→</span>
              </span>
            </div>
          </Link>

          {/* Right Panel: Women's Collection */}
          <Link
            href="/shop/women"
            className="group relative bg-[#5E412B] text-white min-h-[240px] sm:min-h-[260px] grid grid-cols-12 items-center overflow-hidden"
          >
            <div className="col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <h3 className="text-xl sm:text-2xl font-medium uppercase tracking-[0.06em] leading-snug text-white">
                ELEGANCE FOR EVERY MOMENT
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/80 max-w-[280px]">
                Timeless silhouettes for modern women who make every moment count.
              </p>
              <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#B88346] px-5 py-2 text-[11px] font-medium text-white group-hover:bg-[#93452B] transition-colors">
                <span>Explore Women&apos;s Collection</span>
                <span aria-hidden="true">→</span>
              </span>
            </div>
            <div className="col-span-5 h-full relative overflow-hidden">
              <img
                src="/images/prod-cashmere-knit.jpg"
                alt="Elegance Women's Collection"
                className="h-full w-full object-cover object-top contrast-[1.06] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* 5. Best Sellers / Curated Grid */}
      <section
        id="catalog-section"
        className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pt-6 pb-16"
      >
        <div className="text-center mb-9">
          <h2 className="font-serif text-2xl sm:text-[28px] tracking-[0.1em] uppercase text-[#231D1A]">
            {wishlistOnly
              ? "SAVED PIECES"
              : activeCategory !== "all"
              ? activeCategory.replace("-", " ")
              : showAllProducts
              ? "THE FULL CURATION"
              : "BEST SELLERS"}
          </h2>
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#93452B]" />
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
          </div>
          {(activeCategory !== "all" || wishlistOnly) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setWishlistOnly(false);
              }}
              className="mt-3 text-[11px] uppercase tracking-[0.14em] text-[#93452B] hover:underline"
            >
              Reset Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {displayedProducts.map((product) => {
            const isSaved = wishlist.includes(product.id);
            return (
              <div
                key={product.id}
                className="group flex flex-col bg-white border border-[#EDE6DF] overflow-hidden transition-shadow duration-200 hover:shadow-md"
              >
                {/* Product Image (Edge-to-edge, crisp contrast) */}
                <Link
                  href={`/product/${product.id}`}
                  className="relative aspect-[3/4] bg-[#EFEAE4] overflow-hidden block"
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    className="h-full w-full object-cover contrast-[1.06] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />

                  {product.isNew && (
                    <span className="absolute left-2 top-2 bg-[#93452B] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-white">
                      NEW
                    </span>
                  )}
                  {!product.isNew && product.isSale && (
                    <span className="absolute left-2 top-2 bg-[#231D1A] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-white">
                      SALE
                    </span>
                  )}

                  <button
                    type="button"
                    aria-label="Toggle wishlist"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#4E443E] hover:text-[#93452B] transition-colors"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isSaved ? "fill-[#93452B] text-[#93452B]" : ""
                      }`}
                    />
                  </button>

                  {/* Minimal hover quick-action bar */}
                  <div className="absolute inset-x-2 bottom-2 flex gap-1.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddToCart(
                          product,
                          product.colors[0]?.name || "Default",
                          product.sizes[0] || "One Size"
                        );
                        setCartOpen(true);
                      }}
                      className="flex-1 bg-[#FBF9F6]/95 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#231D1A] hover:bg-[#231D1A] hover:text-white transition-colors"
                    >
                      Add to Bag
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleTrackAffiliateClick(product);
                      }}
                      title={`Buy at ${product.partnerName}`}
                      className="bg-[#93452B] px-2.5 py-1.5 text-white hover:bg-[#7A3721] transition-colors flex items-center justify-center"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </Link>

                {/* Product Meta */}
                <div className="p-3 text-center">
                  <Link
                    href={`/product/${product.id}`}
                    className="block text-sm font-bold text-[#231D1A] truncate hover:text-[#93452B] transition-colors"
                  >
                    {product.title}
                  </Link>
                  <div className="mt-0.5 flex items-center justify-center gap-1.5">
                    <span className="text-xs font-semibold text-[#231D1A]">
                      ${product.price.toFixed(2)}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-[11px] text-[#A2958B] line-through">
                        ${product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Color Swatches */}
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    {product.colors.slice(0, 4).map((swatch) => (
                      <span
                        key={swatch.name}
                        title={swatch.name}
                        className="h-3 w-3 rounded-full border border-[#D8CEC4]"
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {displayedProducts.length === 0 && (
          <p className="text-center text-sm text-[#6E625B] py-10">
            No pieces match this filter yet.
          </p>
        )}

        {activeCategory === "all" && !wishlistOnly && products.length > 4 && (
          <div className="mt-10 text-center">
            <Link
              href="/products"
              className="inline-block border border-[#B8ACA2] bg-white px-7 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#231D1A] hover:border-[#93452B] hover:text-[#93452B] transition-colors"
            >
              VIEW ALL PRODUCTS
            </Link>
          </div>
        )}
      </section>

      {/* 7. Top Product Section */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pb-16">
        <div className="text-center mb-9">
          <h2 className="text-xl sm:text-2xl font-medium tracking-[0.08em] uppercase text-[#231D1A]">
            TOP PRODUCT
          </h2>
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#93452B]" />
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {topProducts.map((product) => (
            <div
              key={`top-${product.id}`}
              className="group flex flex-col bg-white border border-[#EDE6DF] overflow-hidden transition-shadow duration-200 hover:shadow-md"
            >
              <Link
                href={`/product/${product.id}`}
                className="relative aspect-[3/4] bg-[#EFEAE4] overflow-hidden block"
              >
                <img
                  src={product.image}
                  alt={product.title}
                  className="h-full w-full object-cover contrast-[1.06] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute left-2 top-2 bg-[#231D1A]/85 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-white">
                  {product.audience}
                </span>
                <div className="absolute inset-x-2 bottom-2 flex gap-1.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAddToCart(
                        product,
                        product.colors[0]?.name || "Default",
                        product.sizes[0] || "One Size"
                      );
                      setCartOpen(true);
                    }}
                    className="flex-1 bg-[#FBF9F6]/95 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#231D1A] hover:bg-[#231D1A] hover:text-white transition-colors"
                  >
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleTrackAffiliateClick(product);
                    }}
                    title={`Buy at ${product.partnerName}`}
                    className="bg-[#93452B] px-2.5 py-1.5 text-white hover:bg-[#7A3721] transition-colors flex items-center justify-center"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </Link>
              <div className="p-3 text-center">
                <Link
                  href={`/product/${product.id}`}
                  className="block text-sm font-bold text-[#231D1A] truncate hover:text-[#93452B] transition-colors"
                >
                  {product.title}
                </Link>
                <p className="mt-0.5 text-xs font-semibold text-[#231D1A]">
                  ${product.price.toFixed(2)} · <span className="font-medium text-[#6E625B]">{product.partnerName}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Split Promotional Carousel (3-second horizontal slide) */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pb-16">
        <div className="relative overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${promoIdx * 100}%)` }}
          >
            {/* Slide 1 */}
            <div className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2">
              <div className="relative bg-[#93452B] text-white overflow-hidden min-h-[290px] flex items-center">
                <div className="relative z-10 w-[58%] p-7 sm:p-10">
                  <h3 className="text-2xl sm:text-[32px] font-semibold leading-[1.15]">
                    Timeless Pieces, Endless Possibilities
                  </h3>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-white/85 max-w-[240px]">
                    Elevate your wardrobe with versatile staples for every season.
                  </p>
                  <Link
                    href="/shop/women"
                    className="mt-6 inline-block bg-[#FBF9F6] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#231D1A] hover:bg-white transition-colors"
                  >
                    SHOP NOW
                  </Link>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-[46%] overflow-hidden rounded-tl-[160px]">
                  <img
                    src="/images/promo-timeless.jpg"
                    alt="Timeless wardrobe staples"
                    className="h-full w-full object-cover contrast-[1.06]"
                  />
                </div>
              </div>

              <div className="relative bg-[#EAE2D8] overflow-hidden min-h-[290px] flex items-center">
                <img
                  src="/images/promo-vase.jpg"
                  alt="Minimalist ceramic vase and arch"
                  className="absolute inset-0 h-full w-full object-cover object-right contrast-[1.06]"
                />
                <div className="relative z-10 max-w-sm p-7 sm:p-10">
                  <h3 className="text-2xl sm:text-[34px] font-semibold text-[#231D1A] leading-tight">
                    Enjoy 15% Off
                  </h3>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-[#5C5049]">
                    YOUR FIRST ORDER
                  </p>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[#5C5049] max-w-[250px]">
                    Sign up and be the first to know about new arrivals, exclusive offers, and more.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById("newsletter-section");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="mt-6 bg-[#93452B] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#7A3721] transition-colors"
                  >
                    SIGN UP &amp; SAVE 15%
                  </button>
                </div>
              </div>
            </div>

            {/* Slide 2: Menswear & Winter Outerwear */}
            <div className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2">
              <div className="relative bg-[#EAE2D8] overflow-hidden min-h-[290px] flex items-center">
                <div className="relative z-10 w-[58%] p-7 sm:p-10">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#93452B] mb-1">
                    MEN&apos;S CURATION
                  </p>
                  <h3 className="text-2xl sm:text-[32px] font-semibold text-[#231D1A] leading-[1.15]">
                    Tailored Menswear, Modern Edge
                  </h3>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[#5C5049] max-w-[240px]">
                    Structured wool overcoats, overshirts, and artisanal leather staples.
                  </p>
                  <Link
                    href="/shop/men"
                    className="mt-6 inline-block bg-[#93452B] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#7A3721] transition-colors"
                  >
                    EXPLORE MEN
                  </Link>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-[46%] overflow-hidden rounded-tl-[160px]">
                  <img
                    src="/images/prod-men-coat.jpg"
                    alt="Tailored Menswear"
                    className="h-full w-full object-cover object-top contrast-[1.06]"
                  />
                </div>
              </div>

              <div className="relative bg-[#93452B] text-white overflow-hidden min-h-[290px] flex items-center">
                <div className="relative z-10 w-[58%] p-7 sm:p-10">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/75 mb-1">
                    COLD WEATHER EDIT
                  </p>
                  <h3 className="text-2xl sm:text-[32px] font-semibold leading-[1.15]">
                    The Winter Coat Collection
                  </h3>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-white/85 max-w-[240px]">
                    Warmth without compromise. Curated merino wool and cashmere layers.
                  </p>
                  <Link
                    href="/category/tops"
                    className="mt-6 inline-block bg-[#FBF9F6] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#231D1A] hover:bg-white transition-colors"
                  >
                    SHOP WINTER
                  </Link>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-[46%] overflow-hidden rounded-tl-[160px]">
                  <img
                    src="/images/prod-wool-coat.jpg"
                    alt="Winter Coat Collection"
                    className="h-full w-full object-cover object-top contrast-[1.06]"
                  />
                </div>
              </div>
            </div>

            {/* Slide 3: Kids & AI Visual Discovery */}
            <div className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2">
              <div className="relative bg-[#93452B] text-white overflow-hidden min-h-[290px] flex items-center">
                <div className="relative z-10 w-[58%] p-7 sm:p-10">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/75 mb-1">
                    KIDS&apos; DEPARTMENT
                  </p>
                  <h3 className="text-2xl sm:text-[32px] font-semibold leading-[1.15]">
                    Thoughtful Essentials for Kids
                  </h3>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-white/85 max-w-[240px]">
                    Soft organic knits and heritage outerwear made for everyday comfort.
                  </p>
                  <Link
                    href="/shop/kids"
                    className="mt-6 inline-block bg-[#FBF9F6] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#231D1A] hover:bg-white transition-colors"
                  >
                    SHOP KIDS
                  </Link>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-[46%] overflow-hidden rounded-tl-[160px]">
                  <img
                    src="/images/prod-kids-jacket.jpg"
                    alt="Kids Heritage Essentials"
                    className="h-full w-full object-cover object-top contrast-[1.06]"
                  />
                </div>
              </div>

              <div className="relative bg-[#EAE2D8] overflow-hidden min-h-[290px] flex items-center">
                <div className="relative z-10 w-[58%] p-7 sm:p-10">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#93452B] mb-1">
                    AI &amp; VISUAL SEARCH
                  </p>
                  <h3 className="text-2xl sm:text-[32px] font-semibold text-[#231D1A] leading-[1.15]">
                    Style Search, Reimagined
                  </h3>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[#5C5049] max-w-[240px]">
                    Upload an inspiration photo or describe your occasion to find exact partner matches.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="mt-6 bg-[#93452B] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#7A3721] transition-colors"
                  >
                    TRY AI SEARCH
                  </button>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-[46%] overflow-hidden rounded-tl-[160px]">
                  <img
                    src="/images/prod-gold-earrings.jpg"
                    alt="AI and Visual Style Discovery"
                    className="h-full w-full object-cover contrast-[1.06]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Promo slide ${idx + 1}`}
                onClick={() => setPromoIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  promoIdx === idx
                    ? "w-5 bg-[#93452B]"
                    : "w-2 bg-[#D6C9BE] hover:bg-[#93452B]/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Loved By Our Customers */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pb-16">
        <div className="text-center mb-10">
          <h2 className="font-serif text-2xl sm:text-[26px] tracking-[0.1em] uppercase text-[#231D1A]">
            LOVED BY OUR CUSTOMERS
          </h2>
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#93452B]" />
            <span className="h-[1px] w-16 bg-[#DDD3C9]" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="border border-[#EDE6DF] bg-white px-7 py-7 flex flex-col justify-between"
            >
              <div className="flex gap-3">
                <span className="font-serif text-4xl leading-none text-[#93452B] select-none">
                  “
                </span>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#4E443E] pt-1">
                  {item.quote}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-3 pl-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFEAE4] font-serif text-xs text-[#93452B] border border-[#DFD5CA]">
                  {item.initials}
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#231D1A]">
                    {item.name}
                  </p>
                  <p className="text-[11px] tracking-widest text-[#93452B]">
                    ★★★★★
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Newsletter Strip */}
      <section
        id="newsletter-section"
        className="relative bg-[#F5EFE8] border-t border-[#EAE0D5] overflow-hidden"
      >
        <BotanicalSprig className="hidden sm:block absolute left-2 bottom-0 w-28 h-28 text-[#B59B88]/55 pointer-events-none" />
        <div className="mx-auto max-w-[1200px] px-6 sm:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:pl-14">
            <Mail className="w-8 h-8 text-[#93452B] stroke-[1.1] shrink-0" />
            <div>
              <h3 className="font-serif text-2xl text-[#231D1A]">Stay in the Know</h3>
              <p className="text-xs text-[#5C5049] mt-0.5">
                Subscribe to get 15% off your first order and be the first to know about new arrivals &amp; offers.
              </p>
            </div>
          </div>

          <div className="w-full md:w-auto min-w-[300px] sm:min-w-[400px]">
            {newsletterDone ? (
              <p className="bg-white border border-[#DDD3C9] px-4 py-3 text-xs text-[#93452B]">
                Thank you for subscribing. Your 15% welcome code is <strong>SOLENE15</strong>.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) setNewsletterDone(true);
                }}
                className="flex"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 bg-white border border-r-0 border-[#DDD3C9] px-4 py-2.5 text-xs text-[#231D1A] placeholder:text-[#9A8E85] focus:outline-none focus:border-[#93452B]"
                />
                <button
                  type="submit"
                  className="bg-[#93452B] px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white hover:bg-[#7A3721] transition-colors"
                >
                  SUBSCRIBE
                </button>
              </form>
            )}
            <p className="mt-1.5 text-[10px] text-[#7D7067]">
              By subscribing, you agree to our <span className="underline">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-[#8F4329] text-white/90">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10 py-14 grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <p className="font-serif text-2xl tracking-[0.16em] text-white">SOLÈNE</p>
            <p className="mt-3 text-xs leading-relaxed text-white/75 max-w-[190px]">
              Timeless elegance. Modern women. Effortless style curated from global boutiques.
            </p>
            <div className="mt-5 flex items-center gap-3 text-xs text-white/80">
              <span className="border border-white/30 px-2 py-0.5">IG</span>
              <span className="border border-white/30 px-2 py-0.5">FB</span>
              <span className="border border-white/30 px-2 py-0.5">PIN</span>
              <span className="border border-white/30 px-2 py-0.5">TT</span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.18em] text-white mb-4">
              SHOP
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              {["New In", "Dresses", "Clothing", "Bags", "Shoes", "Accessories", "Sale"].map(
                (item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => scrollToCatalog("all")}
                      className="hover:text-white transition-colors"
                    >
                      {item}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.18em] text-white mb-4">
              CUSTOMER CARE
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>Partner Shipping Info</li>
              <li>Returns &amp; Exchanges</li>
              <li>Size Guide</li>
              <li>FAQs</li>
              <li>
                <Link href="/account" className="hover:text-white underline">
                  My Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.18em] text-white mb-4">
              ABOUT US
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>Our Story</li>
              <li>Sustainability</li>
              <li>Partner Boutiques</li>
              <li>Affiliate Disclosure</li>
              <li>Lookbook</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.18em] text-white mb-4">
              CONTACT US
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>hello@solene-edit.com</li>
              <li>+1 (555) 123-4567</li>
              <li>123 Mercer Street, New York, NY 10012</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/15">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/70">
            <div className="flex flex-wrap items-center gap-4">
              <span>© 2026 Solène. All Rights Reserved.</span>
              <span>Terms &amp; Conditions</span>
              <span>Privacy Policy</span>
              <span>Affiliate Disclosure</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="mr-1">We Accept:</span>
              {["VISA", "MC", "AMEX", "Apple Pay", "PayPal"].map((badge) => (
                <span
                  key={badge}
                  className="bg-white text-[#231D1A] px-2 py-0.5 text-[9px] font-medium rounded-[2px]"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Drawers */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromCart}
        onTrackAffiliateClick={handleTrackAffiliateClick}
      />

      <SearchDrawer
        open={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onTrackAffiliateClick={handleTrackAffiliateClick}
      />
    </div>
  );
}

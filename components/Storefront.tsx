"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Camera,
} from "lucide-react";
import type { Product, CartItem, CategorySlug } from "@/lib/types";
import {
  readWishlistIds,
  toggleWishlistId,
  WISHLIST_UPDATED_EVENT,
  WISHLIST_OPEN_EVENT,
} from "@/lib/wishlist";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";
import { ProductCard } from "./ProductCard";

interface StorefrontProps {
  initialProducts: Product[];
}

const ANNOUNCEMENTS = [
  "COMPLIMENTARY EXPRESS SHIPPING ON ORDERS OVER $150",
  "THE WINTER LUXE EDIT · CURATED FROM GLOBAL PARTNER BOUTIQUES",
  "USE CODE SOLENE15 FOR 15% OFF YOUR FIRST PARTNER ORDER",
];

const HERO_SLIDES = [
  {
    image: "/hero-img2/first%20image.jpg",
    thumb: "/hero-img2/first%20image.jpg",
    eyebrow: "AUTUMN—WINTER",
    title: "Quiet Precision",
    subtitle: "Architectural wool coats and sculpted silhouettes.",
    cta: "Shop Tailoring",
    ctaHref: "/category/tops",
    align: "object-cover object-[50%_55%]",
    thumbAlign: "object-cover object-center",
  },
  {
    image: "/hero-img2/freestocks-_3Q3tsJ01nc-unsplash.jpg",
    thumb: "/hero-img2/freestocks-_3Q3tsJ01nc-unsplash.jpg",
    eyebrow: "EVENING EDIT",
    title: "Fluid Form",
    subtitle: "Liquid silk-satin cut for effortless movement.",
    cta: "Explore Evening",
    ctaHref: "/category/dresses",
    align: "object-cover object-center",
    thumbAlign: "object-cover object-center",
  },
  {
    image: "/hero-img2/marjan-taghipour-1tjMpBTvFAA-unsplash.jpg",
    thumb: "/hero-img2/marjan-taghipour-1tjMpBTvFAA-unsplash.jpg",
    eyebrow: "MONOCHROME TAILORING",
    title: "Sharp Contrast",
    subtitle: "Crisp poplin, pinstripe suiting, and structured cuts.",
    cta: "Shop Tailoring",
    ctaHref: "/category/tops",
    align: "object-cover object-top",
    thumbAlign: "object-cover object-top",
  },
  {
    image: "/hero-img2/fourthimg.jpg",
    thumb: "/hero-img2/fourthimg.jpg",
    eyebrow: "LEATHER GOODS",
    title: "Iconic Carry",
    subtitle: "Hand-finished calfskin bags and timeless hardware.",
    cta: "View Bags",
    ctaHref: "/category/bags",
    align: "object-cover object-[50%_55%]",
    thumbAlign: "object-cover object-center",
  },
  {
    image: "/hero-img2/image5.jpg",
    thumb: "/hero-img2/image5.jpg",
    eyebrow: "OUTERWEAR",
    title: "Elevated Layers",
    subtitle: "Timeless camel trenches built for every city.",
    cta: "Discover Coats",
    ctaHref: "/products",
    align: "object-cover object-top",
    thumbAlign: "object-cover object-top",
  },
  {
    image: "/hero-img2/tamara-bellis-UfETna4IUuY-unsplash.jpg",
    thumb: "/hero-img2/tamara-bellis-UfETna4IUuY-unsplash.jpg",
    eyebrow: "SEASONAL STATEMENT",
    title: "Effortless Grace",
    subtitle: "Flowing pleated dresses paired with signature carryalls.",
    cta: "Shop Dresses",
    ctaHref: "/category/dresses",
    align: "object-cover object-top",
    thumbAlign: "object-cover object-top",
  },
];

const DEPARTMENTS = [
  {
    number: "01",
    slug: "women" as const,
    title: "Women",
    tag: "Dresses, Tailoring & Leather Bags",
    image: "/search2/women.jpg",
    alt: "Woman in tailored red dress",
    align: "object-cover object-top",
    href: "/shop/women",
    pills: [
      { label: "Tailoring", href: "/category/tops" },
      { label: "Evening Dresses", href: "/category/dresses" },
      { label: "Leather Bags", href: "/category/bags" },
    ],
  },
  {
    number: "02",
    slug: "men" as const,
    title: "Men",
    tag: "Outerwear, Shirts & Footwear",
    image: "/search2/men.jpg",
    alt: "Man wearing tailored coat and trousers",
    align: "object-cover object-top",
    href: "/shop/men",
    pills: [
      { label: "Wool Coats", href: "/category/tops" },
      { label: "Linen Shirts", href: "/shop/men" },
      { label: "Boots", href: "/category/shoes" },
    ],
  },
  {
    number: "03",
    slug: "kids" as const,
    title: "Kids",
    tag: "Organic Knits & Heritage Coats",
    image: "/search2/kid.jpg",
    alt: "Kids wearing casual graphic tees and denim",
    align: "object-cover object-[50%_25%]",
    href: "/shop/kids",
    pills: [
      { label: "Organic Knits", href: "/shop/kids" },
      { label: "Heritage Coats", href: "/category/tops" },
      { label: "Sets", href: "/shop/kids" },
    ],
  },
];

const CATEGORIES: {
  id: string;
  label: string;
  href: string;
  image: string;
}[] = [
  { id: "dresses", label: "Dresses", href: "/category/dresses", image: "/images/prod-pleated-midi.jpg" },
  { id: "tops", label: "Tops & Coats", href: "/category/tops", image: "/images/prod-silk-blouse.jpg" },
  { id: "bottoms", label: "Bottoms", href: "/category/bottoms", image: "/images/cat-bottoms.jpg" },
  { id: "bags", label: "Leather Bags", href: "/category/bags", image: "/images/prod-leather-bag.jpg" },
  { id: "shoes", label: "Footwear", href: "/category/shoes", image: "/images/prod-strappy-heels.jpg" },
  { id: "accessories", label: "Fine Jewelry", href: "/category/accessories", image: "/images/prod-gold-earrings.jpg" },
  { id: "new-in", label: "New In", href: "/category/new-in", image: "/images/prod-wool-coat.jpg" },
  { id: "sale", label: "Seasonal Sale", href: "/category/sale", image: "/images/prod-cashmere-knit.jpg" },
  { id: "silk-slips", label: "Silk Slips", href: "/category/dresses", image: "/images/prod-satin-slip.jpg" },
  { id: "blazers", label: "Blazers", href: "/category/tops", image: "/images/prod-tailored-blazer.jpg" },
  { id: "winter-boots", label: "Winter Boots", href: "/category/shoes", image: "/images/prod-leather-boots.jpg" },
  { id: "mens-coats", label: "Men's Coats", href: "/shop/men", image: "/images/prod-men-coat.jpg" },
  { id: "mens-shirts", label: "Men's Shirts", href: "/shop/men", image: "/images/prod-men-shirt.jpg" },
  { id: "mens-trousers", label: "Men's Trousers", href: "/shop/men", image: "/images/prod-men-trousers.jpg" },
  { id: "mens-bags", label: "Men's Bags", href: "/shop/men", image: "/images/prod-men-bag.jpg" },
  { id: "mens-boots", label: "Men's Boots", href: "/shop/men", image: "/images/prod-men-boots.jpg" },
  { id: "evening-edit", label: "Evening Edit", href: "/category/dresses", image: "/images/prod-w-dress-2.jpg" },
  { id: "trench-wool", label: "Trench & Wool", href: "/category/tops", image: "/images/prod-w-coat-2.jpg" },
  { id: "crossbody", label: "Crossbody Bags", href: "/category/bags", image: "/images/prod-w-bag-2.jpg" },
  { id: "heels-mules", label: "Heels & Mules", href: "/category/shoes", image: "/images/prod-w-heels-2.jpg" },
  { id: "eyewear-acc", label: "Eyewear & Acc.", href: "/category/accessories", image: "/images/prod-w-acc-2.jpg" },
  { id: "kids-knits", label: "Kids' Knits", href: "/shop/kids", image: "/images/prod-kids-knit.jpg" },
  { id: "kids-jackets", label: "Kids' Jackets", href: "/shop/kids", image: "/images/prod-kids-jacket.jpg" },
  { id: "kids-dresses", label: "Kids' Dresses", href: "/shop/kids", image: "/images/prod-kids-dress.jpg" },
];

const LUXE_PARTNERS = [
  "REFORMATION",
  "NET-A-PORTER",
  "POLÈNE",
  "MR PORTER",
  "COS",
  "SÉZANE",
  "MASSIMO DUTTI",
  "MEJURI",
];

export function Storefront({ initialProducts }: StorefrontProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [heroIdx, setHeroIdx] = useState(0);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  const [deptLayout, setDeptLayout] = useState<"accordion" | "lookbook">("lookbook");
  const [activeDept, setActiveDept] = useState<"women" | "men" | "kids">("women");
  const [heroSearchQuery, setHeroSearchQuery] = useState("");
  const [showNavSearch, setShowNavSearch] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      setShowNavSearch(rect.bottom <= 90);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const heroTimer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => clearInterval(heroTimer);
  }, [heroIdx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
      } else if (e.key === "ArrowLeft") {
        setHeroIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("solene_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {
      // ignore
    }
    const syncWish = () => setWishlist(readWishlistIds());
    syncWish();
    window.addEventListener(WISHLIST_UPDATED_EVENT, syncWish);
    window.addEventListener("storage", syncWish);
    return () => {
      window.removeEventListener(WISHLIST_UPDATED_EVENT, syncWish);
      window.removeEventListener("storage", syncWish);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("solene_cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("solene-cart-updated"));
    } catch {
      // ignore
    }
  }, [cart]);

  const toggleWishlist = (id: string) => {
    setWishlist(toggleWishlistId(id));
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

  const newInProducts = useMemo(() => {
    const tagged = products.filter((p) => p.isNew);
    return (tagged.length >= 12 ? tagged : products).slice(0, 12);
  }, [products]);

  const bestSellers = useMemo(() => {
    if (wishlistOnly) {
      return products.filter((p) => wishlist.includes(p.id));
    }
    const best = products.filter((p) => p.isBestSeller);
    return best.length >= 8 ? best.slice(0, 8) : products.slice(0, 8);
  }, [products, wishlistOnly, wishlist]);

  const topProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
      .slice(0, 8);
  }, [products]);

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const currentHero = HERO_SLIDES[heroIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0D0D] text-white pb-16 lg:pb-0">
      {/* 1. Minimal Luxe Top Ticker */}
      <div className="bg-[#141414] border-b border-[#222222] text-[#C89F5D] text-xs tracking-[0.2em] uppercase">
        <div className="w-full flex items-center justify-center px-5 sm:px-10 h-8">
          <p className="truncate">{ANNOUNCEMENTS[announcementIdx]}</p>
        </div>
      </div>

      {/* 2. Nykaa Fashion Luxe Inspired Single-Line Navbar */}
      <header className="sticky top-0 z-30 bg-[#0A0A0A] border-b border-[#222222] font-poppins">
        <div className="w-full px-5 sm:px-10 h-[76px] flex items-center justify-center lg:justify-between gap-6 whitespace-nowrap">
          <div className="flex items-center gap-10 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 text-white">
              <span className="text-[#C89F5D] text-2xl leading-none" aria-hidden="true">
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
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-7 shrink-0">
            <div
              className={`transition-all duration-300 ease-out overflow-hidden ${
                showNavSearch
                  ? "w-72 xl:w-96 opacity-100 translate-y-0"
                  : "w-0 opacity-0 -translate-y-1 pointer-events-none"
              }`}
            >
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2.5 bg-[#191919] border border-[#2C2C2C] hover:border-[#C89F5D]/60 px-4 py-2.5 w-72 xl:w-96 text-left text-sm text-[#9E9E9E] transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 text-[#9E9E9E] shrink-0" />
                <span className="truncate">Search for products, styles, brands</span>
              </button>
            </div>

            <Link
              href="/account"
              className="flex flex-col items-center text-[13px] text-[#E5E5E5] hover:text-[#C89F5D] transition-colors"
            >
              <User className="w-[22px] h-[22px] stroke-[1.6] mb-0.5" />
              <span>Account</span>
            </Link>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event(WISHLIST_OPEN_EVENT))
              }
              className={`flex flex-col items-center text-[13px] transition-colors cursor-pointer ${
                wishlist.length > 0
                  ? "text-[#111111] font-semibold"
                  : "text-[#E5E5E5] hover:text-[#C89F5D]"
              }`}
            >
              <div className="relative">
                <Heart
                  className={`w-[22px] h-[22px] stroke-[1.6] mb-0.5 ${
                    wishlist.length > 0 ? "fill-current" : ""
                  }`}
                />
                {wishlist.length > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#111111] text-[9px] font-bold text-white">
                    {wishlist.length}
                  </span>
                )}
              </div>
              <span>Wishlist</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex flex-col items-center text-[13px] text-[#E5E5E5] hover:text-[#C89F5D] transition-colors"
            >
              <div className="relative">
                <ShoppingBag className="w-[22px] h-[22px] stroke-[1.6] mb-0.5" />
                <span className="absolute -right-2 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] font-bold text-[#0D0D0D]">
                  {totalBagCount}
                </span>
              </div>
              <span>Cart</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Full-Width Editorial Lookbook Hero (Buttons Centered at Bottom, No Text) */}
      <section
        ref={heroRef}
        className="relative w-full bg-[#111111] overflow-hidden border-b border-black/15"
        aria-label="Lookbook Stage Hero"
      >
        {/* Full-Width Sharp-Edged Image Carousel (3-Second Slide Animation) */}
        <div className="relative w-full h-[460px] sm:h-[580px] lg:h-[calc(100vh-220px)] lg:min-h-[520px] overflow-hidden bg-[#141210]">
          <div
            className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${heroIdx * 100}%)` }}
          >
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.image}
                className="relative w-full h-full shrink-0"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  decoding="async"
                  className={`w-full h-full contrast-[1.03] saturate-[0.96] ${slide.align}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
              </div>
            ))}
          </div>

          {/* Left / Right Navigation Arrows */}
          <button
            type="button"
            aria-label="Previous look"
            onClick={() =>
              setHeroIdx(
                (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
              )
            }
            className="hero-nav-btn hidden sm:flex absolute left-5 sm:left-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 backdrop-blur-md border border-black/15 shadow-xl items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111] hover:scale-105 transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 stroke-[1.75]" />
          </button>
          <button
            type="button"
            aria-label="Next look"
            onClick={() =>
              setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length)
            }
            className="hero-nav-btn hidden sm:flex absolute right-5 sm:right-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 backdrop-blur-md border border-black/15 shadow-xl items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111] hover:scale-105 transition-all duration-200 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5 stroke-[1.75]" />
          </button>

          {/* Center-Bottom Search Input + Action Buttons */}
          <div className="absolute inset-x-0 bottom-6 sm:bottom-8 z-10 px-4 flex flex-col items-center gap-3.5">
            {/* Sleek Floating Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchOpen(true);
              }}
              className="w-full max-w-xl bg-white/95 backdrop-blur-md border border-black/15 rounded-full shadow-2xl pl-4 sm:pl-5 pr-1.5 py-1.5 flex items-center gap-2.5 transition-all focus-within:ring-2 focus-within:ring-black/25"
            >
              <Search className="w-4 h-4 text-[#555555] shrink-0" />
              <input
                type="text"
                value={heroSearchQuery}
                onChange={(e) => setHeroSearchQuery(e.target.value)}
                placeholder="Search dresses, coats, leather bags, or styles..."
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#111111] placeholder:text-[#666666] outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Visual Search"
                className="p-2 text-[#555555] hover:text-[#111111] transition-colors cursor-pointer shrink-0"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="submit"
                aria-label="Search catalog"
                className="h-9 px-4 sm:px-5 rounded-full bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#333333] transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>

            {/* Centered Buttons (Single Horizontal Row on Mobile & Desktop) */}
            <div className="flex flex-nowrap items-center justify-center gap-2 sm:gap-4 w-full">
              <Link
                href={currentHero.ctaHref}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-3 px-3.5 sm:px-7 py-2.5 sm:py-3.5 bg-[#111111] border border-[#111111] text-white text-[10px] sm:text-[11px] font-semibold tracking-[0.1em] sm:tracking-[0.2em] uppercase whitespace-nowrap hover:bg-white hover:text-[#111111] transition-colors shadow-lg"
              >
                <span>{currentHero.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </Link>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hero-cta-dark inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3.5 bg-[#111111] border border-[#111111] text-white text-[10px] sm:text-[11px] font-semibold tracking-[0.1em] sm:tracking-[0.18em] uppercase whitespace-nowrap hover:bg-[#222222] transition-colors shadow-lg cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
                <span className="text-white">AI &amp; Visual Search</span>
              </button>
            </div>
          </div>

          {/* 3-Second Progress Bar at Bottom Edge */}
          <div className="progress-track absolute bottom-0 inset-x-0 z-10 h-[2px]">
            <div key={heroIdx} className="progress-fill is-running" />
          </div>
        </div>

        {/* Interactive 6-Thumbnail Filmstrip (Full Width) */}
        <div
          className="w-full h-[76px] sm:h-[108px] bg-white border-t border-black/15 p-2 sm:p-3 grid grid-cols-6 gap-1.5 sm:gap-2.5"
          role="tablist"
          aria-label="Lookbook thumbnails"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = heroIdx === idx;
            return (
              <button
                key={slide.eyebrow}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${idx + 1}: ${slide.title}`}
                onClick={() => setHeroIdx(idx)}
                className={`thumb-btn h-full w-full relative cursor-pointer ${
                  isActive ? "is-active" : ""
                }`}
              >
                <img
                  src={slide.thumb}
                  alt={`${slide.title} thumbnail`}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full ${slide.thumbAlign}`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Partner House Strip (Seamless Brand Marquee) */}
      <section className="marquee-wrapper border-b border-white/10 bg-[#0A0A0A] h-[52px] flex items-center overflow-hidden">
        <div className="marquee-track items-center">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center gap-12 sm:gap-16 lg:gap-20 pr-12 sm:pr-16 lg:pr-20"
            >
              {LUXE_PARTNERS.map((brand) => (
                <React.Fragment key={`${dup}-${brand}`}>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#9A9690] hover:text-[#C89F5D] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {brand}
                  </button>
                  <span className="text-[#C89F5D]/50 text-[8px]">◆</span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 5. What You Are Searching For — Full-Width Interactive Accordion & Lookbook Departments */}
      <section
        className="w-full pt-10 pb-8"
        aria-label="Curated Departments"
      >
        <div className="flex items-end justify-between gap-4 px-4 sm:px-8 mb-6">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              Curated Departments
            </p>
            <h2 className="mt-1 text-[21px] sm:text-3xl font-semibold tracking-tight text-white whitespace-nowrap">
              What You Are Searching For
            </h2>
          </div>

          {/* Right Controls: Layout Toggle + View All (Desktop Only) */}
          <div className="hidden lg:flex items-center gap-7 shrink-0">
            <div
              className="hidden lg:inline-flex items-center p-1 rounded-full bg-[#121212] border border-white/10"
              role="group"
              aria-label="Layout view switcher"
            >
              <button
                type="button"
                onClick={() => setDeptLayout("accordion")}
                className={`px-4 py-1.5 rounded-full text-[11px] tracking-[0.12em] uppercase font-medium transition-all duration-300 cursor-pointer ${
                  deptLayout === "accordion"
                    ? "bg-[#C89F5D] text-[#0A0A0A]"
                    : "text-[#9A9690] hover:text-[#F5F3EF]"
                }`}
              >
                Accordion
              </button>
              <button
                type="button"
                onClick={() => setDeptLayout("lookbook")}
                className={`px-4 py-1.5 rounded-full text-[11px] tracking-[0.12em] uppercase font-medium transition-all duration-300 cursor-pointer ${
                  deptLayout === "lookbook"
                    ? "bg-[#C89F5D] text-[#0A0A0A]"
                    : "text-[#9A9690] hover:text-[#F5F3EF]"
                }`}
              >
                Lookbook
              </button>
            </div>

            <Link
              href="/products"
              className="editorial-link text-xs tracking-[0.2em] uppercase text-[#F5F3EF]/90 hover:text-[#C89F5D] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4 text-[#C89F5D]" />
            </Link>
          </div>
        </div>

        {/* Interactive Cards Grid (Full Width, 0 Border Radius) */}
        <div
          className={
            deptLayout === "accordion" ? "layout-accordion" : "layout-lookbook"
          }
        >
          {DEPARTMENTS.map((dept) => {
            const isActive = activeDept === dept.slug;

            return (
              <Link
                key={dept.slug}
                href={dept.href}
                data-id={dept.slug}
                onMouseEnter={() => {
                  if (
                    typeof window !== "undefined" &&
                    window.innerWidth >= 1024
                  ) {
                    setActiveDept(dept.slug);
                  }
                }}
                className={`dept-card group block ${isActive ? "is-active" : ""}`}
              >
                <img
                  src={dept.image}
                  alt={dept.alt}
                  loading="lazy"
                  decoding="async"
                  className={`dept-img absolute inset-0 w-full h-full ${dept.align}`}
                />

                {/* Bottom Gradient for text legibility while keeping subject clear */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/20 via-40% to-transparent" />

                {/* Bottom Content */}
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 z-10">
                  <h3 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-semibold text-[#F5F3EF] leading-none">
                    {dept.title}
                  </h3>

                  {/* Expandable Details (Desktop Only) */}
                  <div className="dept-details">
                    <div className="dept-details-inner">
                      <span className="cta-gold inline-flex items-center gap-3 px-6 py-3 rounded-full border border-[#C89F5D]/70 text-[11px] tracking-[0.2em] uppercase font-medium text-[#F5F3EF]">
                        <span>Explore Collection</span>
                        <ArrowRight className="arrow-icon w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. Shop By Category — 24+ Categories Infinite Horizontal Scroll */}
      <section className="w-full pt-8 pb-10 overflow-hidden">
        <div className="flex items-end justify-between px-4 sm:px-8 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              Browse By Type
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Shop By Category
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D]"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="marquee-wrapper w-full overflow-hidden">
          <div className="category-marquee-track">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex items-stretch gap-3 sm:gap-4 pr-3 sm:pr-4"
              >
                {CATEGORIES.map(({ id, label, href, image }) => (
                  <Link
                    key={`${dup}-${id}`}
                    href={href}
                    className="category-tile group relative w-[160px] sm:w-[190px] lg:w-[210px] shrink-0 aspect-[3/4] overflow-hidden bg-[#181818] block"
                  >
                    <img
                      src={image}
                      alt={label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top contrast-[1.05] transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors">
                        {label}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6b. H&M-Style NEW IN Section (Full-Width 6x2 Edge-to-Edge Grid) */}
      <section className="w-full pt-6 pb-10">
        <div className="w-full px-4 sm:px-8 pb-6 flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              Just Arrived
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              New In
            </h2>
          </div>
          <Link
            href="/category/new-in"
            aria-label="View all New In"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D] transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="w-full grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-0 bg-white">
          {newInProducts.map((product) => (
            <Link
              key={`newin-${product.id}`}
              href={`/product/${product.id}`}
              title={`${product.title} — $${product.price.toFixed(2)}`}
              className="group relative aspect-[3/4] bg-white p-3 sm:p-5 overflow-hidden block transition-all duration-150 hover:ring-1 hover:ring-inset hover:ring-black"
            >
              <img
                src={product.image}
                alt={product.title}
                className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* 9. Best Sellers — Full-Width 4-Column Editorial Product Grid */}
      <section
        id="catalog-section"
        className="w-full pb-16"
      >
        <div className="flex items-end justify-between px-4 sm:px-8 mb-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              {wishlistOnly ? "Your Edit" : "Most Coveted"}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {wishlistOnly ? "Saved Pieces" : "Best Sellers"}
            </h2>
          </div>
          {wishlistOnly ? (
            <button
              type="button"
              onClick={() => setWishlistOnly(false)}
              className="text-xs font-medium uppercase tracking-[0.14em] text-[#C89F5D] hover:underline"
            >
              Show All
            </button>
          ) : (
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D]"
            >
              <span>View All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-[1px] bg-[#242424] border-y border-[#242424]">
          {bestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={wishlist.includes(product.id)}
              onToggleWishlist={toggleWishlist}
              onQuickAdd={(p, color, size) => {
                handleAddToCart(p, color, size);
                setCartOpen(true);
              }}
              onTrackAffiliate={handleTrackAffiliateClick}
            />
          ))}
        </div>

        {!wishlistOnly && (
          <div className="mt-10 text-center">
            <Link
              href="/products"
              className="inline-block border border-[#333333] bg-[#141414] px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#C89F5D] hover:text-[#C89F5D] transition-colors"
            >
              VIEW ALL PRODUCTS
            </Link>
          </div>
        )}
      </section>

      {/* 10. Top Product Section — Full-Width Horizontal Scroll */}
      <section className="w-full pb-16">
        <div className="flex items-end justify-between px-4 sm:px-8 mb-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              Trending Now
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Top Product
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D]"
          >
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="no-scrollbar w-full flex overflow-x-auto snap-x snap-mandatory gap-[1px] bg-[#242424] border-y border-[#242424]">
          {topProducts.map((product) => (
            <div
              key={`top-${product.id}`}
              className="w-[50%] lg:w-[25%] shrink-0 snap-start"
            >
              <ProductCard
                product={product}
                badgeText={product.audience}
                isSaved={wishlist.includes(product.id)}
                onToggleWishlist={toggleWishlist}
                onQuickAdd={(p, color, size) => {
                  handleAddToCart(p, color, size);
                  setCartOpen(true);
                }}
                onTrackAffiliate={handleTrackAffiliateClick}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 11. Newsletter */}
      <section
        id="newsletter-section"
        className="bg-[#121212] border-t border-[#222222]"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D] mb-1">
              PRIVATE ACCESS
            </p>
            <h3 className="text-2xl font-semibold text-white">
              Join The Solène Luxe Edit
            </h3>
            <p className="text-xs text-[#A3A3A3] mt-1">
              Receive 15% off your first partner order and early access to seasonal curations.
            </p>
          </div>

          <div className="w-full md:w-auto min-w-[300px] sm:min-w-[420px]">
            {newsletterDone ? (
              <p className="bg-[#1A1A1A] border border-[#333333] px-4 py-3 text-xs text-[#C89F5D]">
                Welcome to Solène Luxe. Your code is <strong>SOLENE15</strong>.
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
                  className="flex-1 bg-[#1A1A1A] border border-r-0 border-[#2E2E2E] px-4 py-3 text-xs text-white placeholder:text-[#7A7A7A] focus:outline-none focus:border-[#C89F5D]"
                />
                <button
                  type="submit"
                  className="bg-[#C89F5D] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0D0D0D] hover:bg-[#D9B477] transition-colors"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 13. Minimal Luxe Footer */}
      <footer className="bg-[#080808] border-t border-[#1F1F1F] text-[#A3A3A3]">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 py-14 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <p className="text-lg font-semibold tracking-[0.18em] text-white uppercase">
              <span className="text-[#C89F5D]">✦</span> SOLÈNE{" "}
              <span className="font-normal text-[#C89F5D]">LUXE</span>
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#7A7A7A] max-w-[220px]">
              Curated luxury fashion, menswear, and kids&apos; essentials from global partner houses.
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Shop
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/shop/women" className="hover:text-[#C89F5D]">Women</Link></li>
              <li><Link href="/shop/men" className="hover:text-[#C89F5D]">Men</Link></li>
              <li><Link href="/shop/kids" className="hover:text-[#C89F5D]">Kids</Link></li>
              <li><Link href="/products" className="hover:text-[#C89F5D]">All Products</Link></li>
              <li><Link href="/category/sale" className="hover:text-[#C89F5D]">Sale</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/category/dresses" className="hover:text-[#C89F5D]">Dresses</Link></li>
              <li><Link href="/category/tops" className="hover:text-[#C89F5D]">Tops &amp; Coats</Link></li>
              <li><Link href="/category/bags" className="hover:text-[#C89F5D]">Bags</Link></li>
              <li><Link href="/category/shoes" className="hover:text-[#C89F5D]">Shoes</Link></li>
              <li><Link href="/category/accessories" className="hover:text-[#C89F5D]">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Client Services
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/account" className="hover:text-[#C89F5D]">My Account</Link></li>
              <li><Link href="/login" className="hover:text-[#C89F5D]">Sign In / Register</Link></li>
              <li>Partner Shipping &amp; Returns</li>
              <li>hello@solene-luxe.com</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#1A1A1A]">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#737373]">
            <span>© 2026 Solène Luxe. All Rights Reserved.</span>
            <div className="flex items-center gap-5">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Affiliate Disclosure</span>
            </div>
          </div>
        </div>
      </footer>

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
        initialQuery={heroSearchQuery}
        onClose={() => setSearchOpen(false)}
        onTrackAffiliateClick={handleTrackAffiliateClick}
      />
    </div>
  );
}

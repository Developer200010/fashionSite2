"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
  MessageCircle,
  SlidersHorizontal,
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
    image: "/search2/womenr2.jpg",
    alt: "Woman wearing tulle gown in editorial portrait",
    align: "object-cover object-[48%_25%]",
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
    image: "/search2/men4.png",
    alt: "Man wearing tailored taupe suit leaning on classic convertible",
    align: "object-cover object-[49%_42%]",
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
    image: "/search2/kid2.png",
    alt: "Kids wearing striped tee and trench coat",
    align: "object-cover object-[50%_15%]",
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
  { id: "shoes", label: "Shoes", href: "/category/shoes", image: "/images/u-shoe-1.jpg" },
  { id: "necklaces", label: "Necklaces", href: "/category/accessories", image: "/images/u-acc-1.jpg" },
  { id: "bracelets", label: "Bracelets", href: "/category/accessories", image: "/images/u-acc-2.jpg" },
  { id: "footwear", label: "Footwear", href: "/category/shoes", image: "/images/u-shoe-2.jpg" },
  { id: "earrings", label: "Earrings", href: "/category/accessories", image: "/images/prod-gold-earrings.jpg" },
  { id: "sunglasses", label: "Sunglasses", href: "/category/accessories", image: "/hero-img2/tamara-bellis-IwVRO3TLjLc-unsplash.jpg" },
  { id: "leather-bags", label: "Leather Bags", href: "/category/bags", image: "/images/prod-leather-bag.jpg" },
  { id: "heels", label: "Heels & Mules", href: "/category/shoes", image: "/images/prod-strappy-heels.jpg" },
  { id: "boots", label: "Leather Boots", href: "/category/shoes", image: "/images/prod-leather-boots.jpg" },
  { id: "crossbody", label: "Crossbody Bags", href: "/category/bags", image: "/images/prod-w-bag-2.jpg" },
  { id: "silk-scarves", label: "Silk Scarves", href: "/category/accessories", image: "/images/u-acc-3.jpg" },
  { id: "leather-belts", label: "Leather Belts", href: "/category/accessories", image: "/images/u-acc-4.jpg" },
  { id: "scarves", label: "Scarves & Wraps", href: "/category/accessories", image: "/images/prod-kids-scarf.jpg" },
  { id: "totes", label: "Tote Bags", href: "/category/bags", image: "/images/u-bag-1.jpg" },
  { id: "clutches", label: "Evening Clutches", href: "/category/bags", image: "/images/u-bag-2.jpg" },
  { id: "loafers", label: "Loafers", href: "/category/shoes", image: "/images/u-shoe-3.jpg" },
  { id: "sneakers", label: "Sneakers", href: "/category/shoes", image: "/images/u-shoe-4.jpg" },
  { id: "shoulder-bags", label: "Shoulder Bags", href: "/category/bags", image: "/images/u-bag-3.jpg" },
  { id: "mini-bags", label: "Mini Bags", href: "/category/bags", image: "/images/u-bag-4.jpg" },
  { id: "sandals", label: "Strappy Sandals", href: "/category/shoes", image: "/images/prod-w-heels-2.jpg" },
  { id: "travel-bags", label: "Weekender Bags", href: "/category/bags", image: "/images/prod-men-bag.jpg" },
  { id: "chelsea-boots", label: "Chelsea Boots", href: "/category/shoes", image: "/images/prod-men-boots.jpg" },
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

  const [activeDept, setActiveDept] = useState<"women" | "men" | "kids">("women");
  const [heroSearchQuery, setHeroSearchQuery] = useState("");
  const [showNavSearch, setShowNavSearch] = useState(false);
  const [activeProcessStep, setActiveProcessStep] = useState<number>(0);
  const heroRef = useRef<HTMLElement>(null);
  const howItWorksRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = howItWorksRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.from(".hiw-header", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true,
        },
      });

      const wavePath = el.querySelector<SVGPathElement>(".hiw-wave-path");
      if (wavePath) {
        const len = wavePath.getTotalLength();
        gsap.set(wavePath, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        gsap.to(wavePath, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".hiw-wave-stage",
            start: "top 82%",
            end: "bottom 55%",
            scrub: 0.8,
          },
        });
      }

      gsap.from(".hiw-node-card", {
        y: 20,
        opacity: 0,
        stagger: 0.14,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".hiw-wave-stage",
          start: "top 80%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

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
              <Link href="/about" className="hover:text-[#C89F5D] transition-colors">
                About Us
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

      {/* 5. Shop By Category — 22 Accessory & Footwear Categories Infinite Horizontal Scroll */}
      <section className="w-full pt-10 pb-8 overflow-hidden" aria-label="Shop By Category">
        <div className="flex items-end justify-between px-4 sm:px-8 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              Accessories &amp; Footwear
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Shop By Category
            </h2>
          </div>
          <Link
            href="/category/accessories"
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
                      className="h-full w-full object-cover object-center contrast-[1.05] transition-transform duration-300 ease-out group-hover:scale-[1.05]"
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

      {/* 6. What You Are Searching For — Full-Width Interactive Accordion & Lookbook Departments */}
      <section
        className="w-full pt-8 pb-8"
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

          {/* Right Controls: View All (Desktop Only) */}
          <div className="hidden lg:flex items-center shrink-0">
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
        <div className="layout-accordion">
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
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />

              {/* Hover Overlay: Additional Details & CTA Button */}
              <div className="pointer-events-none absolute inset-3 sm:inset-5 bg-gradient-to-t from-black/90 via-black/45 to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90 bg-black/60 px-2 py-0.5 backdrop-blur-sm">
                    {product.partnerName}
                  </span>
                  {product.colors.length > 0 && (
                    <span className="flex items-center gap-1">
                      {product.colors.slice(0, 3).map((c) => (
                        <span
                          key={c.name}
                          className="w-2.5 h-2.5 rounded-full border border-white/70"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </span>
                  )}
                </div>

                <div className="translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-white/75">
                    {product.audience} · {product.category}
                  </p>
                  <h3 className="mt-0.5 text-xs sm:text-sm font-semibold text-white line-clamp-1">
                    {product.title}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-white">
                    <span>${product.price.toFixed(2)}</span>
                    {product.originalPrice && (
                      <span className="text-[10px] font-normal text-white/60 line-through">
                        ${product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <span className="mt-2.5 inline-flex items-center gap-1.5 bg-white text-[#111111] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <span>Shop Now</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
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

      {/* 10. How It Works — GSAP Scroll-Driven Curved Process (AI Assistant + Visual Search) */}
      <section
        ref={howItWorksRef}
        className="w-full pt-8 pb-16 overflow-visible"
        aria-label="How It Works"
      >
        <div className="hiw-header flex items-end justify-between px-4 sm:px-8 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              AI Assistant &amp; Visual Search
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              How It Works
            </h2>
          </div>
          <p className="hidden sm:block text-xs uppercase tracking-[0.14em] text-[#A3A3A3]">
            Hover any circle to preview
          </p>
        </div>

        {(() => {
          const steps = [
            {
              num: "1",
              title: "Ask AI to Find Clothes",
              desc: "Tell AI what you want to wear or your budget.",
              tag: "Step 01 · Ask AI",
              previewTitle: '"Winter wool coat under $200"',
              previewSub: "Tell AI your style, season, or budget in simple words.",
              image: "/images/how-ask-ai.jpg",
              cta: "Ask AI",
              action: "ai" as const,
              icon: Sparkles,
              pos: "left-[12.5%] top-[66%]",
              textPos: "bottom-[calc(34%+44px)]",
            },
            {
              num: "2",
              title: "See AI Outfit Picks",
              desc: "Get instant clothes & accessories picked for you.",
              tag: "Step 02 · Outfit Picks",
              previewTitle: "Camel Wool Overcoat · $189",
              previewSub: "See matching clothes and accessories in seconds.",
              image: "/images/prod-wool-coat.jpg",
              cta: "Ask AI",
              action: "ai" as const,
              icon: SlidersHorizontal,
              pos: "left-[37.5%] top-[30%]",
              textPos: "top-[calc(30%+44px)]",
            },
            {
              num: "3",
              title: "Search With Any Photo",
              desc: "Upload a photo to find the same look.",
              tag: "Step 03 · Photo Search",
              previewTitle: "Upload Any Outfit Photo",
              previewSub: "Take or upload a photo to find similar clothes.",
              image: "/images/how-search-bar.jpg",
              cta: "Search Photo",
              action: "search" as const,
              icon: Camera,
              pos: "left-[62.5%] top-[70%]",
              textPos: "bottom-[calc(30%+44px)]",
            },
            {
              num: "4",
              title: "Add to Bag & Buy",
              desc: "Pick your size, add to bag, and check out.",
              tag: "Step 04 · Shop Easy",
              previewTitle: "Trench Coat & Luna Bag",
              previewSub: "Pick your favorite item, add to bag, and buy.",
              image: "/images/prod-w-coat-2.jpg",
              cta: "Open Search",
              action: "search" as const,
              icon: ShoppingBag,
              pos: "left-[87.5%] top-[32%]",
              textPos: "top-[calc(32%+44px)]",
            },
          ];

          return (
            <div className="px-4 sm:px-8">
              {/* Desktop Curved Wave Timeline */}
              <div className="hiw-wave-stage hidden lg:block relative z-30 w-full h-[340px] bg-[#141414] border border-[#242424] px-8 overflow-visible">
                {/* GSAP-Animated SVG Wave */}
                <svg
                  viewBox="0 0 1200 220"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {/* Subtle guide track */}
                  <path
                    d="M 20 120 C 80 145, 110 145, 150 145 C 240 145, 340 65, 450 65 C 560 65, 640 155, 750 155 C 860 155, 940 70, 1050 70 C 1110 70, 1150 85, 1180 95"
                    fill="none"
                    stroke="rgba(128,128,128,0.18)"
                    strokeWidth="2"
                  />
                  {/* Scroll-drawn active wave */}
                  <path
                    className="hiw-wave-path"
                    d="M 20 120 C 80 145, 110 145, 150 145 C 240 145, 340 65, 450 65 C 560 65, 640 155, 750 155 C 860 155, 940 70, 1050 70 C 1110 70, 1150 85, 1180 95"
                    fill="none"
                    stroke="#111111"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>

                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = activeProcessStep === idx;

                  return (
                    <div
                      key={step.num}
                      className="hiw-node-card absolute inset-0 pointer-events-none"
                    >
                      {/* Text + Watermark Number */}
                      <div
                        onMouseEnter={() => setActiveProcessStep(idx)}
                        className={`pointer-events-auto absolute -translate-x-1/2 flex items-center gap-4 whitespace-nowrap cursor-pointer transition-opacity duration-300 ${
                          idx === 0
                            ? "left-[12.5%] top-[12%]"
                            : idx === 1
                            ? "left-[37.5%] top-[54%]"
                            : idx === 2
                            ? "left-[62.5%] top-[14%]"
                            : "left-[87.5%] top-[56%]"
                        }`}
                      >
                        <h3 className="relative text-xl font-semibold text-white">
                          {step.title}
                        </h3>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none select-none text-6xl font-bold text-black/[0.06] leading-none"
                        >
                          {step.num}
                        </span>
                      </div>

                      {/* Interactive Circle Node on the Wave + Floating Hover Preview */}
                      <div
                        className={`pointer-events-auto group/node absolute -translate-x-1/2 -translate-y-1/2 z-20 ${step.pos}`}
                      >
                        <button
                          type="button"
                          onMouseEnter={() => setActiveProcessStep(idx)}
                          onFocus={() => setActiveProcessStep(idx)}
                          onClick={() =>
                            step.action === "ai"
                              ? window.dispatchEvent(new Event("solene-open-ai-chat"))
                              : setSearchOpen(true)
                          }
                          aria-label={`${step.title}: ${step.desc}`}
                          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shadow-md ${
                            isActive
                              ? "hero-cta-dark bg-[#111111] text-white scale-110 ring-4 ring-black/10"
                              : "bg-white text-[#111111] border border-[#D4D4D4] hover:scale-105"
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </button>

                        {/* Large Visual Hover Preview Card */}
                        <div
                          className={`pointer-events-none opacity-0 group-hover/node:opacity-100 transition-all duration-200 absolute w-[340px] xl:w-[380px] bg-white border border-[#D4D4D4] shadow-2xl overflow-hidden z-40 ${
                            idx === 0
                              ? "left-0 bottom-full mb-4 -translate-y-1 group-hover/node:translate-y-0"
                              : idx === 1
                              ? "left-1/2 -translate-x-1/2 top-full mt-4 translate-y-1 group-hover/node:translate-y-0"
                              : idx === 2
                              ? "left-1/2 -translate-x-1/2 bottom-full mb-4 -translate-y-1 group-hover/node:translate-y-0"
                              : "right-0 top-full mt-4 translate-y-1 group-hover/node:translate-y-0"
                          }`}
                        >
                          <div className="relative w-full h-48 bg-[#F2F2F2] overflow-hidden">
                            <img
                              src={step.image}
                              alt={step.previewTitle}
                              className="w-full h-full object-cover object-[50%_20%]"
                            />
                            <span className="absolute top-3 left-3 bg-[#111111] text-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                              {step.tag}
                            </span>
                          </div>
                          <div className="p-4 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm sm:text-base font-semibold text-[#111111] truncate">
                                {step.previewTitle}
                              </p>
                              <p className="text-xs text-[#666666] truncate mt-0.5">
                                {step.previewSub}
                              </p>
                            </div>
                            <span className="shrink-0 bg-[#111111] text-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                              {step.cta} →
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile / Tablet Sticky-Stacking Overlapping Cards (No Links) */}
              <div className="lg:hidden space-y-6 pb-8">
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const stickyClass =
                    idx === 0
                      ? "top-20 z-10"
                      : idx === 1
                      ? "top-24 z-20"
                      : idx === 2
                      ? "top-28 z-30"
                      : "top-32 z-40";

                  return (
                    <div
                      key={`mob-${step.num}`}
                      className={`sticky ${stickyClass} bg-[#141414] border border-[#242424] shadow-lg overflow-hidden`}
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#181818] overflow-hidden">
                        <img
                          src={step.image}
                          alt={step.title}
                          loading="lazy"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="p-5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="hero-cta-dark w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-base font-semibold text-white truncate">
                              {step.title}
                            </h3>
                            <p className="text-xs text-[#A3A3A3] truncate mt-0.5">
                              {step.desc}
                            </p>
                          </div>
                        </div>
                        <span className="text-2xl font-bold text-black/15 shrink-0">
                          0{step.num}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>

      {/* 11. Community — Editorial Email Signup */}
      <section
        id="newsletter-section"
        className="w-full bg-[#121212] border-t border-[#222222]"
        aria-label="Solène Community"
      >
        <div className="w-full px-4 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex items-center justify-center overflow-hidden">
            <img
              src="/community/download%20(6).jpg"
              alt="Solène Luxe fashion community editorial"
              loading="lazy"
              decoding="async"
              className="w-full h-auto max-h-[520px] object-contain"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center lg:pl-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89F5D]">
              Community · Private Access
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Join The Solène Community
            </h2>
            <p className="text-xs sm:text-sm text-[#A3A3A3] mt-3 max-w-xl leading-relaxed">
              Receive early access to seasonal partner curations, private styling notes, and 15% off your first curated order.
            </p>

            <div className="mt-6 w-full max-w-lg">
              {newsletterDone ? (
                <p className="bg-[#1A1A1A] border border-[#333333] px-4 py-3 text-xs text-[#C89F5D]">
                  Welcome to the Solène Community. Your invitation code is{" "}
                  <strong>SOLENE15</strong>.
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail.trim()) setNewsletterDone(true);
                  }}
                  className="flex flex-col sm:flex-row gap-2 sm:gap-0"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-[#1A1A1A] border sm:border-r-0 border-[#2E2E2E] px-4 py-3 text-xs text-white placeholder:text-[#7A7A7A] focus:outline-none focus:border-[#C89F5D]"
                  />
                  <button
                    type="submit"
                    className="hero-cta-dark bg-[#111111] border border-[#111111] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-90"
                  >
                    Join Community
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 13. Minimal Luxe Footer */}
      <footer className="bg-[#080808] border-t border-[#1F1F1F] text-[#A3A3A3]">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 py-14 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <p className="text-2xl font-semibold tracking-[0.18em] text-white uppercase">
              <span className="text-[#C89F5D]">✦</span> SOLÈNE{" "}
              <span className="font-normal text-[#C89F5D]">LUXE</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#7A7A7A] max-w-[280px]">
              Curated luxury fashion, menswear, and kids&apos; essentials from global partner houses.
            </p>
          </div>

          <div>
            <h4 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Shop
            </h4>
            <ul className="space-y-2.5 text-sm sm:text-[15px]">
              <li><Link href="/shop/women" className="hover:text-[#C89F5D]">Women</Link></li>
              <li><Link href="/shop/men" className="hover:text-[#C89F5D]">Men</Link></li>
              <li><Link href="/shop/kids" className="hover:text-[#C89F5D]">Kids</Link></li>
              <li><Link href="/products" className="hover:text-[#C89F5D]">All Products</Link></li>
              <li><Link href="/category/sale" className="hover:text-[#C89F5D]">Sale</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm sm:text-[15px]">
              <li><Link href="/category/dresses" className="hover:text-[#C89F5D]">Dresses</Link></li>
              <li><Link href="/category/tops" className="hover:text-[#C89F5D]">Tops &amp; Coats</Link></li>
              <li><Link href="/category/bags" className="hover:text-[#C89F5D]">Bags</Link></li>
              <li><Link href="/category/shoes" className="hover:text-[#C89F5D]">Shoes</Link></li>
              <li><Link href="/category/accessories" className="hover:text-[#C89F5D]">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-white mb-4">
              Client Services
            </h4>
            <ul className="space-y-2.5 text-sm sm:text-[15px]">
              <li><Link href="/account" className="hover:text-[#C89F5D]">My Account</Link></li>
              <li><Link href="/login" className="hover:text-[#C89F5D]">Sign In / Register</Link></li>
              <li><Link href="/about" className="hover:text-[#C89F5D]">About Us</Link></li>
              <li>Partner Shipping &amp; Returns</li>
              <li>hello@solene-luxe.com</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#1A1A1A]">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[#737373]">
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

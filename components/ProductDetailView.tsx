"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ShoppingBag,
  Check,
  Heart,
  Sparkles,
  Camera,
  ChevronDown,
} from "lucide-react";
import type { CartItem, Product } from "@/lib/types";
import {
  readWishlistIds,
  toggleWishlistId,
  WISHLIST_UPDATED_EVENT,
} from "@/lib/wishlist";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";
import { ProductCard } from "./ProductCard";

interface ProductDetailViewProps {
  product: Product;
  similarProducts: Product[];
  allProducts: Product[];
}

export function ProductDetailView({
  product: initialProduct,
  similarProducts,
  allProducts,
}: ProductDetailViewProps) {
  const [product, setProduct] = useState<Product>(initialProduct);
  const [selectedColor, setSelectedColor] = useState<string>(
    initialProduct.colors[0]?.name || "Default"
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    initialProduct.sizes[0] || "One Size"
  );
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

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
    } catch {
      // ignore
    }
  }, [cart]);

  const handleAddToCart = (itemProduct: Product, color: string, size: string) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === itemProduct.id &&
          item.selectedColor === color &&
          item.selectedSize === size
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === itemProduct.id &&
          item.selectedColor === color &&
          item.selectedSize === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        { product: itemProduct, quantity: 1, selectedColor: color, selectedSize: size },
      ];
    });
  };

  const handleMainAdd = () => {
    handleAddToCart(product, selectedColor, selectedSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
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

  const handleTrackAffiliateClick = (targetProduct: Product) => {
    window.open(targetProduct.affiliateUrl, "_blank", "noopener,noreferrer");
    fetch(`/api/products/${targetProduct.id}`, { method: "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.product && targetProduct.id === product.id) {
          setProduct(data.product);
        }
      })
      .catch(() => {});
  };

  const toggleWishlist = (id: string) => {
    setWishlist(toggleWishlistId(id));
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isSaved = wishlist.includes(product.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0D0D] text-white pb-16 lg:pb-0">
      {/* Single-line Header */}
      <header className="sticky top-0 z-30 bg-[#0A0A0A]/90 backdrop-blur-md border-b border-[#222222] font-poppins">
        <div className="w-full px-5 sm:px-10 h-[76px] flex items-center justify-center lg:justify-between gap-6 whitespace-nowrap">
          <div className="hidden lg:flex items-center gap-4">
            <Link
              href={`/category/${product.category}`}
              className="inline-flex items-center gap-2 text-sm lg:text-base font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{product.category}</span>
            </Link>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2.5 text-2xl sm:text-[26px] font-semibold tracking-[0.18em] text-white uppercase"
          >
            <span className="text-[#C89F5D] text-2xl leading-none">✦</span>
            <span>SOLÈNE <span className="font-normal text-[#C89F5D]">LUXE</span></span>
          </Link>

          <div className="hidden lg:flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hero-cta-dark inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>Search</span>
              <Camera className="w-4 h-4 text-white/80" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative text-white hover:text-[#C89F5D] transition-colors cursor-pointer"
              aria-label="Open bag"
            >
              <ShoppingBag className="w-[22px] h-[22px] stroke-[1.6]" />
              <span className="absolute -right-2 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#C89F5D] text-[11px] font-bold text-[#0D0D0D]">
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 pt-6">
        <nav className="text-xs text-[#A3A3A3] flex items-center gap-2">
          <Link href="/" className="hover:text-[#C89F5D]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/category/${product.category}`}
            className="capitalize hover:text-[#C89F5D]"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-white font-medium truncate">
            {product.title}
          </span>
        </nav>
      </div>

      {/* H&M-Style Split Product Stage: Scrollable 3-Image Gallery (Left) + Sticky Details & Accordion (Right) */}
      <main className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: 3-Image Vertical Scroll Gallery (Horizontal Swipe on Mobile) */}
          <div className="lg:col-span-7">
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none">
              {[
                {
                  key: "full",
                  label: "01 · Full Silhouette",
                  imgClass: "object-cover object-top scale-100",
                },
                {
                  key: "angle-upper",
                  label: "02 · Upper Detail",
                  imgClass:
                    "object-cover object-top origin-[28%_18%] scale-[1.8]",
                },
                {
                  key: "angle-lower",
                  label: "03 · Craft & Texture",
                  imgClass:
                    "object-cover object-bottom origin-[75%_78%] scale-[2.1]",
                },
              ].map((view, idx) => (
                <div
                  key={view.key}
                  className="relative w-[86%] sm:w-[70%] lg:w-full shrink-0 snap-center aspect-[3/4] bg-[#161616] overflow-hidden border border-[#222222]"
                >
                  <img
                    src={product.image}
                    alt={`${product.title} — ${view.label}`}
                    className={`h-full w-full contrast-[1.05] transition-transform duration-500 ${view.imgClass}`}
                  />
                  {idx === 0 && product.isNew && (
                    <span className="absolute left-4 top-4 bg-[#C89F5D] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0D0D0D]">
                      NEW
                    </span>
                  )}
                  {idx === 0 && (
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Save to wishlist"
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#0D0D0D]/80 text-white hover:text-[#C89F5D] shadow-sm transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isSaved ? "fill-[#C89F5D] text-[#C89F5D]" : ""
                        }`}
                      />
                    </button>
                  )}
                  <span className="absolute bottom-3 left-3 bg-[#0A0A0A]/75 backdrop-blur-sm px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[#CCCCCC]">
                    {view.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Sticky Product Details + Accordions */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start bg-[#141414] border border-[#242424] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#C89F5D]">
                Partner Boutique · {product.partnerName}
              </p>
              <span className="text-[11px] uppercase tracking-wider bg-[#222222] px-2.5 py-0.5 text-[#CCCCCC]">
                {product.audience}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold text-white leading-tight">
              {product.title}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-white">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-base text-[#7A7A7A] line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            {product.colors.length > 0 && (
              <div className="mt-6">
                <span className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-2.5">
                  Color: <strong className="text-white">{selectedColor}</strong>
                </span>
                <div className="flex items-center gap-3">
                  {product.colors.map((c) => {
                    const active = c.name === selectedColor;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        title={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        className={`h-7 w-7 rounded-full border transition-all cursor-pointer ${
                          active
                            ? "ring-2 ring-[#C89F5D] ring-offset-2 ring-offset-[#141414] border-transparent"
                            : "border-[#3A3A3A]"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {product.sizes.length > 0 && (
              <div className="mt-6">
                <span className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-2.5">
                  Size: <strong className="text-white">{selectedSize}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? "border-[#C89F5D] bg-[#C89F5D] text-[#0D0D0D] font-semibold"
                            : "border-[#2E2E2E] bg-[#1A1A1A] text-white hover:border-[#C89F5D]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Primary CTAs */}
            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={() => handleTrackAffiliateClick(product)}
                className="flex w-full items-center justify-center gap-2 bg-[#C89F5D] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0D0D0D] hover:bg-[#D9B477] transition-colors cursor-pointer"
              >
                <span>Buy at {product.partnerName}</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleMainAdd}
                className="flex w-full items-center justify-center gap-2 border border-[#3A3A3A] bg-[#1A1A1A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#C89F5D] hover:text-[#C89F5D] transition-colors cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-[#8E8E8E]">
                Affiliate link · Checkout is completed directly on {product.partnerName}.
              </p>

              <div className="pt-1 text-center">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C89F5D] underline underline-offset-4 decoration-current/60 hover:opacity-75 transition-opacity"
                >
                  <span>Choose another product</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* H&M-Style Product Accordions */}
            <div className="mt-7 border-t border-[#262626] divide-y divide-[#262626]">
              {[
                {
                  id: "description",
                  title: "Description & Fit",
                  content: (
                    <div className="space-y-3">
                      <p className="text-sm leading-relaxed text-[#CCCCCC]">
                        {product.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {product.season.map((s) => (
                          <span
                            key={s}
                            className="bg-[#222222] px-2.5 py-1 text-[11px] uppercase tracking-wider text-[#CCCCCC]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ),
                },
                {
                  id: "materials",
                  title: "Materials & Care",
                  content: (
                    <p className="text-sm leading-relaxed text-[#CCCCCC]">
                      Crafted for longevity using premium partner atelier materials. Follow the garment care label on {product.partnerName} for dry-clean or gentle cold wash instructions.
                    </p>
                  ),
                },
                {
                  id: "sizing",
                  title: "Size & Measurements",
                  content: (
                    <p className="text-sm leading-relaxed text-[#CCCCCC]">
                      Available in {product.sizes.join(", ")}. True-to-size editorial fit tailored for {product.audience} styling.
                    </p>
                  ),
                },
                {
                  id: "delivery",
                  title: "Delivery & Partner Checkout",
                  content: (
                    <p className="text-sm leading-relaxed text-[#CCCCCC]">
                      Selecting &ldquo;Buy at {product.partnerName}&rdquo; opens the official partner boutique product page for secure checkout, shipping, and returns.
                    </p>
                  ),
                },
              ].map((section) => {
                const isOpen = openAccordion === section.id;
                return (
                  <div key={section.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion(isOpen ? null : section.id)
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-white hover:text-[#C89F5D] transition-colors cursor-pointer"
                    >
                      <span>{section.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#C89F5D] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && <div className="pb-4">{section.content}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Similar Products Section */}
        <section className="mt-16">
          <div className="text-center mb-9">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[0.08em] uppercase text-white">
              SIMILAR PRODUCTS
            </h2>
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <span className="h-[1px] w-16 bg-[#2C2C2C]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C89F5D]" />
              <span className="h-[1px] w-16 bg-[#2C2C2C]" />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-[1px] bg-[#242424] border border-[#242424]">
            {similarProducts.map((sim) => (
              <ProductCard
                key={sim.id}
                product={sim}
                isSaved={wishlist.includes(sim.id)}
                onToggleWishlist={toggleWishlist}
                onQuickAdd={(p, color, size) => {
                  handleAddToCart(p, color, size);
                  setCartOpen(true);
                }}
                onTrackAffiliate={handleTrackAffiliateClick}
              />
            ))}
          </div>
        </section>
      </main>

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
        products={allProducts}
        onClose={() => setSearchOpen(false)}
        onTrackAffiliateClick={handleTrackAffiliateClick}
      />
    </div>
  );
}

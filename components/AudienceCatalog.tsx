"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Sparkles,
  Camera,
  ShoppingBag,
  ArrowLeft,
  SlidersHorizontal,
} from "lucide-react";
import type { AudienceSlug, CartItem, Product } from "@/lib/types";
import {
  readWishlistIds,
  toggleWishlistId,
  WISHLIST_UPDATED_EVENT,
} from "@/lib/wishlist";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";
import { ProductCard } from "./ProductCard";
import {
  FilterSidePanel,
  DEFAULT_FILTERS,
  type FilterState,
} from "./FilterSidePanel";

interface AudienceCatalogProps {
  audience: AudienceSlug;
  initialProducts: Product[];
}

const AUDIENCE_META: Record<
  AudienceSlug,
  { title: string; subtitle: string; image: string; bannerImage: string }
> = {
  women: {
    title: "Women's Collection",
    subtitle: "Dresses, tailored coats, leather bags, and footwear from partner boutiques.",
    image: "/search/women.png",
    bannerImage: "/images/hero-editorial.jpg",
  },
  men: {
    title: "Men's Collection",
    subtitle: "Structured wool outerwear, overshirts, and modern menswear staples.",
    image: "/search/men.png",
    bannerImage: "/hero-img/pexels-cottonbro-7610408.jpg",
  },
  kids: {
    title: "Kids' Collection",
    subtitle: "Soft knits, heritage jackets, and comfortable everyday essentials.",
    image: "/search/kid.png",
    bannerImage: "/images/hero-shop-hd.jpg",
  },
};

export function AudienceCatalog({
  audience,
  initialProducts,
}: AudienceCatalogProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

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

  const departmentProducts = useMemo(
    () => products.filter((p) => (p.audience || "women") === audience),
    [products, audience]
  );

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [departmentProducts]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    departmentProducts.forEach((p) =>
      p.colors.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [departmentProducts]);

  const availablePartners = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => set.add(p.partnerName));
    return Array.from(set).sort();
  }, [departmentProducts]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => set.add(p.category));
    return Array.from(set).sort();
  }, [departmentProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...departmentProducts];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((p) => {
        const hay = [
          p.title,
          p.description,
          p.partnerName,
          p.category,
          ...p.tags,
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    if (filters.category !== "all") {
      list = list.filter((p) => p.category === filters.category);
    }

    if (filters.sizes.length > 0) {
      list = list.filter((p) =>
        p.sizes.some((s) => filters.sizes.includes(s))
      );
    }

    if (filters.colors.length > 0) {
      list = list.filter((p) =>
        p.colors.some((c) => filters.colors.includes(c.name))
      );
    }

    if (filters.season !== "all") {
      list = list.filter((p) =>
        p.season.includes(filters.season as Product["season"][number])
      );
    }

    if (filters.partner !== "all") {
      list = list.filter((p) => p.partnerName === filters.partner);
    }

    if (filters.minPrice !== "") {
      const min = Number(filters.minPrice);
      if (!Number.isNaN(min)) list = list.filter((p) => p.price >= min);
    }

    if (filters.maxPrice !== "") {
      const max = Number(filters.maxPrice);
      if (!Number.isNaN(max)) list = list.filter((p) => p.price <= max);
    }

    if (filters.sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === "popular") {
      list.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
    }

    return list;
  }, [departmentProducts, query, filters]);

  const activeFilterCount =
    filters.sizes.length +
    filters.colors.length +
    (filters.category !== "all" ? 1 : 0) +
    (filters.season !== "all" ? 1 : 0) +
    (filters.partner !== "all" ? 1 : 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0);

  const meta = AUDIENCE_META[audience];
  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0B] text-[#F5F3EF] pb-16 lg:pb-0">
      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[#0C0C0B]/85 backdrop-blur-md border-b border-white/10 font-poppins">
        <div className="w-full px-5 sm:px-10 h-16 md:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm lg:text-base font-medium tracking-[0.14em] uppercase text-[#9A968E] hover:text-[#F5F3EF] transition-colors p-2 -ml-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <div className="hidden lg:flex items-center gap-6 text-base font-medium tracking-[0.12em] uppercase border-l border-white/15 pl-6">
              {(["women", "men", "kids"] as AudienceSlug[]).map((aud) => (
                <Link
                  key={aud}
                  href={`/shop/${aud}`}
                  className={
                    aud === audience
                      ? "text-[#C89F5D] font-semibold"
                      : "text-[#9A968E] hover:text-[#F5F3EF] transition-colors"
                  }
                >
                  {aud}
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2.5 text-xl sm:text-2xl lg:text-[26px] tracking-[0.18em] font-semibold text-[#F5F3EF] hover:opacity-90 transition-opacity uppercase whitespace-nowrap"
          >
            <span className="text-[#C89F5D] text-xl sm:text-2xl leading-none">✦</span>
            <span>
              SOLÈNE{" "}
              <span className="font-normal text-[#C89F5D]">
                LUXE
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-[#C89F5D]/40 bg-[#C89F5D]/5 hover:bg-[#C89F5D]/15 text-xs sm:text-[13px] font-medium tracking-[0.14em] uppercase text-[#C89F5D] transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI / Visual Search</span>
              <Camera className="w-4 h-4 opacity-80" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative inline-flex items-center justify-center p-2 text-[#F5F3EF] hover:text-[#C89F5D] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[22px] h-[22px] stroke-[1.6]" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#C89F5D] text-[#0C0C0B] text-[11px] font-semibold flex items-center justify-center leading-none">
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Elevated Editorial Hero Banner with Background Image + Circle Avatar */}
      <section className="collection-hero-banner relative w-full h-[320px] md:h-[380px] overflow-hidden bg-[#141413]">
        <img
          src={meta.bannerImage}
          alt={meta.title}
          className="w-full h-full object-cover object-top opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0C0B] via-[#0C0C0B]/80 to-[#0C0C0B]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-transparent to-[#0C0C0B]/30" />

        <div className="absolute inset-0 max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col justify-end pb-10 md:pb-12">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 sm:gap-6">
            <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full overflow-hidden border-2 border-[#C89F5D]/60 shrink-0 bg-[#1E1E1E] shadow-xl">
              <img
                src={meta.image}
                alt={meta.title}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="text-center sm:text-left max-w-xl">
              <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.24em] uppercase text-[#C89F5D] mb-2">
                Curated Department · {departmentProducts.length} Pieces
              </p>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#F5F3EF] tracking-tight leading-[1.08]">
                {meta.title}
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* Redesigned Sticky Search & Filter Toolbar */}
      <section className="sticky top-16 md:top-20 z-30 w-full bg-[#0C0C0B]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 py-3 lg:py-0 lg:h-16">
            {/* Left: Category Pill Tabs */}
            <nav
              aria-label="Department Categories"
              className="no-scrollbar flex items-center gap-5 sm:gap-7 overflow-x-auto pb-1 lg:pb-0 h-full"
            >
              <button
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, category: "all" }))
                }
                className={`relative py-2 lg:h-full inline-flex items-center text-[13px] font-medium tracking-[0.16em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                  filters.category === "all"
                    ? "text-[#C89F5D]"
                    : "text-[#9A968E] hover:text-[#F5F3EF]"
                }`}
              >
                All
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C89F5D] transition-opacity ${
                    filters.category === "all" ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>

              {availableCategories.map((cat) => {
                const active = filters.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        category: cat as FilterState["category"],
                      }))
                    }
                    className={`relative py-2 lg:h-full inline-flex items-center text-[13px] font-medium tracking-[0.16em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? "text-[#C89F5D]"
                        : "text-[#9A968E] hover:text-[#F5F3EF]"
                    }`}
                  >
                    {cat}
                    <span
                      className={`absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C89F5D] transition-opacity ${
                        active ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            {/* Right: Minimalist Inline Search, Filter Toggle & Count */}
            <div className="flex items-center justify-between lg:justify-end gap-4 sm:gap-6">
              <div className="relative flex-1 sm:w-64 lg:flex-initial">
                <Search className="w-4 h-4 text-[#9A968E] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${audience} products...`}
                  className="w-full bg-transparent border-b border-white/15 focus:border-[#C89F5D] py-1.5 pl-6 pr-2 text-sm text-[#F5F3EF] placeholder:text-[#9A968E]/70 outline-none transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.16em] uppercase text-[#F5F3EF] hover:text-[#C89F5D] transition-colors py-1.5 shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#C89F5D] text-[10px] font-semibold text-[#0C0C0B]">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <span className="hidden sm:inline-block text-[13px] text-[#9A968E] tracking-[0.04em] whitespace-nowrap pl-4 border-l border-white/10">
                Showing <strong className="text-[#F5F3EF]">{filteredProducts.length}</strong> of{" "}
                {departmentProducts.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Product Grid */}
      <main className="max-w-[1440px] w-full mx-auto flex-1 px-3 sm:px-8 py-6 sm:py-10 md:py-14">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-12">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={wishlist.includes(product.id)}
              onToggleWishlist={(id) => setWishlist(toggleWishlistId(id))}
              onQuickAdd={(p, color, size) => {
                handleAddToCart(p, color, size);
                setCartOpen(true);
              }}
              onTrackAffiliate={handleTrackAffiliateClick}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-sm text-[#A3A3A3]">
              No products matched your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilters(DEFAULT_FILTERS);
              }}
              className="mt-3 border border-[#2E2E2E] bg-[#161616] px-5 py-2 text-xs uppercase tracking-[0.14em] text-white hover:border-[#C89F5D]"
            >
              Clear Filters
            </button>
          </div>
        )}
      </main>

      <FilterSidePanel
        open={filterOpen}
        filters={filters}
        availableSizes={availableSizes}
        availableColors={availableColors}
        availablePartners={availablePartners}
        availableCategories={availableCategories}
        hideAudienceFilter
        resultCount={filteredProducts.length}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
        onClose={() => setFilterOpen(false)}
      />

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

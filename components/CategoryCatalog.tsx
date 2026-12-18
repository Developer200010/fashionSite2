"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  SlidersHorizontal,
  Search,
  Sparkles,
  Camera,
  ShoppingBag,
} from "lucide-react";
import type { CartItem, CategorySlug, Product } from "@/lib/types";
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

interface CategoryCatalogProps {
  slug: CategorySlug;
  initialProducts: Product[];
}

const CATEGORY_INFO: Record<
  CategorySlug,
  { title: string; description: string; image: string }
> = {
  all: {
    title: "All Products",
    description:
      "Browse our complete curation of partner boutique pieces across Women, Men, and Kids.",
    image: "/images/prod-satin-slip.jpg",
  },
  dresses: {
    title: "Dresses",
    description:
      "Silk slip dresses, pleated midis, and winter knit silhouettes curated from partner boutiques.",
    image: "/images/prod-pleated-midi.jpg",
  },
  tops: {
    title: "Tops & Outerwear",
    description:
      "Tailored blazers, wool overcoats, cashmere knits, and draped silk shirts.",
    image: "/images/prod-silk-blouse.jpg",
  },
  bottoms: {
    title: "Bottoms",
    description:
      "Pleated wool trousers, tailored linen pants, and fluid bias-cut skirts.",
    image: "/images/cat-bottoms.jpg",
  },
  bags: {
    title: "Bags",
    description:
      "Structured calfskin totes, crossbody bags, and artisanal leather carryalls.",
    image: "/images/prod-leather-bag.jpg",
  },
  shoes: {
    title: "Shoes",
    description:
      "Strappy leather heels, Italian winter boots, loafers, and everyday slides.",
    image: "/images/prod-strappy-heels.jpg",
  },
  accessories: {
    title: "Accessories",
    description:
      "18k gold vermeil jewelry, cashmere scarves, belts, and tortoiseshell eyewear.",
    image: "/images/prod-gold-earrings.jpg",
  },
  "new-in": {
    title: "New In",
    description:
      "The latest seasonal arrivals across women's, men's, and kids' partner collections.",
    image: "/images/prod-wool-coat.jpg",
  },
  sale: {
    title: "Seasonal Sale",
    description:
      "Limited-time partner markdowns on timeless coats, knitwear, and footwear.",
    image: "/images/prod-cashmere-knit.jpg",
  },
};

export function CategoryCatalog({ slug, initialProducts }: CategoryCatalogProps) {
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

  const categoryProducts = useMemo(() => {
    if (slug === "all") {
      return products;
    }
    if (slug === "new-in") {
      return products.filter((p) => p.isNew);
    }
    if (slug === "sale") {
      return products.filter(
        (p) => p.isSale || (p.originalPrice && p.originalPrice > p.price)
      );
    }
    return products.filter((p) => p.category === slug);
  }, [products, slug]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    categoryProducts.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [categoryProducts]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    categoryProducts.forEach((p) =>
      p.colors.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [categoryProducts]);

  const availablePartners = useMemo(() => {
    const set = new Set<string>();
    categoryProducts.forEach((p) => set.add(p.partnerName));
    return Array.from(set).sort();
  }, [categoryProducts]);

  const availableCategories = useMemo(() => {
    if (slug !== "all") return undefined;
    const set = new Set<string>();
    categoryProducts.forEach((p) => set.add(p.category));
    return Array.from(set).sort();
  }, [categoryProducts, slug]);

  const filteredProducts = useMemo(() => {
    let list = [...categoryProducts];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((p) =>
        [p.title, p.description, p.partnerName, ...p.tags]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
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

    if (filters.audience !== "all") {
      list = list.filter((p) => (p.audience || "women") === filters.audience);
    }

    if (filters.category !== "all") {
      list = list.filter((p) => p.category === filters.category);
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
  }, [categoryProducts, query, filters]);

  const activeFilterCount =
    filters.sizes.length +
    filters.colors.length +
    (filters.audience !== "all" ? 1 : 0) +
    (filters.category !== "all" ? 1 : 0) +
    (filters.season !== "all" ? 1 : 0) +
    (filters.partner !== "all" ? 1 : 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0);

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

  const info = CATEGORY_INFO[slug];
  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const quickTabs = [
    { key: "all", label: "All", type: "reset" as const },
    { key: "women", label: "Women", type: "audience" as const },
    { key: "men", label: "Men", type: "audience" as const },
    { key: "kids", label: "Kids", type: "audience" as const },
    ...(slug === "all"
      ? [
          { key: "bags", label: "Bags", type: "category" as const },
          { key: "shoes", label: "Footwear", type: "category" as const },
          { key: "accessories", label: "Accessories", type: "category" as const },
        ]
      : []),
  ];

  const isTabActive = (tab: (typeof quickTabs)[number]) => {
    if (tab.type === "reset") {
      return filters.audience === "all" && filters.category === "all";
    }
    if (tab.type === "audience") {
      return filters.audience === tab.key && filters.category === "all";
    }
    return filters.category === tab.key;
  };

  const handleTabClick = (tab: (typeof quickTabs)[number]) => {
    if (tab.type === "reset") {
      setFilters((prev) => ({ ...prev, audience: "all", category: "all" }));
    } else if (tab.type === "audience") {
      setFilters((prev) => ({
        ...prev,
        audience: tab.key as FilterState["audience"],
        category: "all",
      }));
    } else {
      setFilters((prev) => ({
        ...prev,
        audience: "all",
        category: tab.key as FilterState["category"],
      }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0C0B] text-[#F5F3EF] pb-16 lg:pb-0">
      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[#0C0C0B]/85 backdrop-blur-md border-b border-white/10 font-poppins">
        <div className="w-full px-5 sm:px-10 h-16 md:h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm lg:text-base font-medium tracking-[0.14em] uppercase text-[#9A968E] hover:text-[#F5F3EF] transition-colors p-2 -ml-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>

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
          src="/images/hero-shop-hd.jpg"
          alt="Solène Luxe curated fashion boutique"
          className="w-full h-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0C0B] via-[#0C0C0B]/80 to-[#0C0C0B]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-transparent to-[#0C0C0B]/30" />

        <div className="absolute inset-0 max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col justify-end pb-10 md:pb-12">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 sm:gap-6">
            <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full overflow-hidden border-2 border-[#C89F5D]/60 shrink-0 bg-[#1E1E1E] shadow-xl">
              <img
                src={info.image}
                alt={info.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="text-center sm:text-left max-w-xl">
              <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.24em] uppercase text-[#C89F5D] mb-2">
                Category · {categoryProducts.length} Curated Pieces
              </p>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#F5F3EF] tracking-tight leading-[1.08]">
                {info.title}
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
              aria-label="Product Categories"
              className="no-scrollbar flex items-center gap-5 sm:gap-7 overflow-x-auto pb-1 lg:pb-0 h-full"
            >
              {quickTabs.map((tab) => {
                const active = isTabActive(tab);
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleTabClick(tab)}
                    className={`relative py-2 lg:h-full inline-flex items-center text-[13px] font-medium tracking-[0.16em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? "text-[#C89F5D]"
                        : "text-[#9A968E] hover:text-[#F5F3EF]"
                    }`}
                  >
                    {tab.label}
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
                  placeholder={`Search in ${info.title}...`}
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
                {categoryProducts.length}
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
              No products matched your selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilters(DEFAULT_FILTERS);
              }}
              className="mt-3 border border-[#2E2E2E] bg-[#161616] px-5 py-2 text-xs uppercase tracking-[0.14em] text-white hover:border-[#C89F5D]"
            >
              Clear All Filters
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

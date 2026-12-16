"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Sparkles,
  Camera,
  ShoppingBag,
  ArrowLeft,
  ExternalLink,
  Heart,
  SlidersHorizontal,
} from "lucide-react";
import type { AudienceSlug, CartItem, Product } from "@/lib/types";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";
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
  { title: string; subtitle: string }
> = {
  women: {
    title: "Women's Collection",
    subtitle: "Dresses, tailored coats, leather bags, and footwear from partner boutiques.",
  },
  men: {
    title: "Men's Collection",
    subtitle: "Structured wool outerwear, overshirts, and modern menswear staples.",
  },
  kids: {
    title: "Kids' Collection",
    subtitle: "Soft knits, heritage jackets, and comfortable everyday essentials.",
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
      const savedWish = localStorage.getItem("solene_wishlist");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore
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
    <div className="min-h-screen flex flex-col bg-[#FBF9F6] text-[#231D1A] pb-16 lg:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FBF9F6] border-b border-[#EDE6DF]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#5C5049] hover:text-[#93452B] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <div className="hidden sm:flex items-center gap-4 text-xs uppercase tracking-[0.14em] border-l border-[#E7DFD7] pl-4">
              {(["women", "men", "kids"] as AudienceSlug[]).map((aud) => (
                <Link
                  key={aud}
                  href={`/shop/${aud}`}
                  className={
                    aud === audience
                      ? "text-[#93452B] font-semibold"
                      : "text-[#6E625B] hover:text-[#231D1A]"
                  }
                >
                  {aud}
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/"
            className="text-xl font-semibold tracking-[0.18em] text-[#231D1A]"
          >
            SOLÈNE
          </Link>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 border border-[#DDD3C9] bg-white px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#231D1A] hover:border-[#93452B] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#93452B]" />
              <span className="hidden sm:inline">AI / Image Search</span>
              <Camera className="w-3.5 h-3.5 text-[#6E625B]" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative text-[#231D1A] hover:text-[#93452B]"
              aria-label="Open bag"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#93452B] text-[9px] font-medium text-white">
                {totalBagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Page Banner */}
      <section className="bg-[#F4EFEA] border-b border-[#E7DFD7] py-10 px-4 sm:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#93452B]">
            Curated Department
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-semibold text-[#231D1A]">
            {meta.title}
          </h1>
          <p className="mt-2 text-sm text-[#5C5049] max-w-xl">{meta.subtitle}</p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 py-5 border-b border-[#EDE6DF]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="inline-flex items-center gap-2 bg-[#231D1A] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#93452B] transition-colors shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#93452B] text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#8B7E74] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${audience} products...`}
                className="w-full border border-[#D8CEC4] bg-white pl-9 pr-4 py-2 text-xs text-[#231D1A] placeholder:text-[#9A8E85] focus:border-[#93452B] focus:outline-none"
              />
            </div>
          </div>

          <p className="text-xs text-[#6E625B]">
            Showing <strong>{filteredProducts.length}</strong> of{" "}
            {departmentProducts.length} pieces
          </p>
        </div>
      </section>

      {/* Product Grid */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 sm:px-8 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const isSaved = wishlist.includes(product.id);
            return (
              <div
                key={product.id}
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
                  {product.isNew && (
                    <span className="absolute left-2 top-2 bg-[#93452B] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-white">
                      NEW
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Toggle wishlist"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setWishlist((prev) =>
                        prev.includes(product.id)
                          ? prev.filter((id) => id !== product.id)
                          : [...prev, product.id]
                      );
                    }}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#4E443E] hover:text-[#93452B]"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isSaved ? "fill-[#93452B] text-[#93452B]" : ""
                      }`}
                    />
                  </button>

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
                    className="block text-sm font-bold text-[#231D1A] truncate hover:text-[#93452B]"
                  >
                    {product.title}
                  </Link>
                  <p className="mt-0.5 text-xs font-semibold text-[#231D1A]">
                    ${product.price.toFixed(2)} · <span className="font-medium text-[#6E625B]">{product.partnerName}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-sm text-[#6E625B]">
              No products matched your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilters(DEFAULT_FILTERS);
              }}
              className="mt-3 border border-[#D8CEC4] bg-white px-5 py-2 text-xs uppercase tracking-[0.14em] text-[#231D1A] hover:border-[#93452B]"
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

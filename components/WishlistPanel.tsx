"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  X,
  ExternalLink,
  Trash2,
  ArrowUpDown,
} from "lucide-react";
import type { Product } from "@/lib/types";
import {
  readWishlistIds,
  writeWishlistIds,
  WISHLIST_UPDATED_EVENT,
  WISHLIST_OPEN_EVENT,
} from "@/lib/wishlist";

type SortMode = "saved" | "price-asc" | "price-desc";

export function WishlistPanel() {
  const pathname = usePathname();
  const [ids, setIds] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("saved");

  const syncWishlist = useCallback(() => {
    setIds(readWishlistIds());
  }, []);

  const ensureProductsLoaded = useCallback(async () => {
    if (products.length > 0) return;
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(Array.isArray(data.products) ? data.products : []);
      }
    } catch {
      // ignore
    }
  }, [products.length]);

  useEffect(() => {
    syncWishlist();
    const handleOpen = () => {
      syncWishlist();
      ensureProductsLoaded();
      setOpen(true);
    };
    window.addEventListener(WISHLIST_UPDATED_EVENT, syncWishlist);
    window.addEventListener("storage", syncWishlist);
    window.addEventListener(WISHLIST_OPEN_EVENT, handleOpen);
    return () => {
      window.removeEventListener(WISHLIST_UPDATED_EVENT, syncWishlist);
      window.removeEventListener("storage", syncWishlist);
      window.removeEventListener(WISHLIST_OPEN_EVENT, handleOpen);
    };
  }, [syncWishlist, ensureProductsLoaded, pathname]);

  useEffect(() => {
    if (ids.length > 0 || open) {
      ensureProductsLoaded();
    }
  }, [ids.length, open, ensureProductsLoaded]);

  const savedProducts = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    const list = ids
      .map((id) => map.get(id))
      .filter((p): p is Product => Boolean(p));

    if (sortMode === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortMode === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [ids, products, sortMode]);

  const priceStats = useMemo(() => {
    if (savedProducts.length === 0) return null;
    const prices = savedProducts.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const total = prices.reduce((sum, p) => sum + p, 0);
    return { min, max, total };
  }, [savedProducts]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const handleRemove = (id: string) => {
    const next = ids.filter((item) => item !== id);
    setIds(next);
    writeWishlistIds(next);
  };

  const handleClearAll = () => {
    setIds([]);
    writeWishlistIds([]);
  };

  const handleTrackAffiliate = (product: Product) => {
    window.open(product.affiliateUrl, "_blank", "noopener,noreferrer");
    fetch(`/api/products/${product.id}`, { method: "POST" }).catch(() => {});
  };

  return (
    <>
      {/* Left-Side Floating Wishlist Pop-up Button (visible when items are saved) */}
      {ids.length > 0 && (
        <button
          type="button"
          onClick={() => {
            ensureProductsLoaded();
            setOpen(true);
          }}
          aria-label={`Open Wishlist (${ids.length} saved)`}
          className="hero-cta-dark fixed left-4 sm:left-6 bottom-20 lg:bottom-6 z-40 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#111111] border border-black/20 text-white text-xs font-semibold uppercase tracking-[0.14em] shadow-2xl hover:scale-[1.03] transition-all cursor-pointer"
        >
          <Heart className="w-4 h-4 fill-white text-white shrink-0" />
          <span className="text-white">Wishlist</span>
          <span className="flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-white text-[#111111] text-[11px] font-bold">
            {ids.length}
          </span>
        </button>
      )}

      {/* Left Slide-Over Wishlist & Price Compare Side Panel */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <aside
            aria-label="Wishlist and Price Comparison"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md h-full bg-white text-[#111111] shadow-2xl border-r border-black/15 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-black/10">
              <div className="flex items-center gap-2.5">
                <Heart className="w-5 h-5 fill-[#111111] text-[#111111]" />
                <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#111111]">
                  Wishlist ({ids.length})
                </h2>
              </div>
              <div className="flex items-center gap-3">
                {ids.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[11px] uppercase tracking-[0.12em] text-[#666666] hover:text-[#111111] transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close wishlist"
                  className="p-1 text-[#555555] hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Price Comparison Controls & Summary */}
            {savedProducts.length > 0 && priceStats && (
              <div className="px-5 py-3.5 bg-[#F7F7F7] border-b border-black/10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#555555]">
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Compare Price
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: "saved", label: "Saved" },
                        { id: "price-asc", label: "Low → High" },
                        { id: "price-desc", label: "High → Low" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortMode(opt.id)}
                        className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                          sortMode === opt.id
                            ? "bg-[#111111] text-white border-[#111111]"
                            : "bg-white text-[#555555] border-black/15 hover:text-[#111111]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-white border border-black/10 p-2.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#666666]">
                      Lowest
                    </p>
                    <p className="text-xs font-bold text-[#111111] mt-0.5">
                      ${priceStats.min.toFixed(2)}
                    </p>
                  </div>
                  <div className="border-x border-black/10">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#666666]">
                      Highest
                    </p>
                    <p className="text-xs font-bold text-[#111111] mt-0.5">
                      ${priceStats.max.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#666666]">
                      Total ({savedProducts.length})
                    </p>
                    <p className="text-xs font-bold text-[#111111] mt-0.5">
                      ${priceStats.total.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Saved Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {savedProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <Heart className="w-10 h-10 text-[#CCCCCC] mb-3" />
                  <p className="text-sm font-semibold text-[#111111]">
                    Your wishlist is empty
                  </p>
                  <p className="text-xs text-[#666666] mt-1 max-w-xs">
                    Tap the heart icon on any product to save it here and compare prices.
                  </p>
                </div>
              ) : (
                savedProducts.map((product) => {
                  const isLowest =
                    savedProducts.length > 1 &&
                    priceStats &&
                    product.price === priceStats.min;
                  const hasDiscount =
                    product.originalPrice && product.originalPrice > product.price;

                  return (
                    <div
                      key={product.id}
                      className="flex gap-3.5 pb-4 border-b border-black/10"
                    >
                      <Link
                        href={`/product/${product.id}`}
                        onClick={() => setOpen(false)}
                        className="w-20 h-26 shrink-0 bg-[#F5F5F5] overflow-hidden block"
                      >
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full h-full object-cover object-top"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${product.id}`}
                              onClick={() => setOpen(false)}
                              className="text-xs font-semibold uppercase tracking-[0.06em] text-[#111111] hover:underline truncate"
                            >
                              {product.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleRemove(product.id)}
                              aria-label={`Remove ${product.title} from wishlist`}
                              className="text-[#777777] hover:text-[#111111] p-0.5 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-[11px] uppercase tracking-[0.12em] text-[#666666] mt-0.5">
                            {product.partnerName} · {product.audience}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#111111]">
                              ${product.price.toFixed(2)}
                            </span>
                            {hasDiscount && (
                              <span className="text-xs text-[#888888] line-through">
                                ${product.originalPrice!.toFixed(2)}
                              </span>
                            )}
                            {isLowest && (
                              <span className="px-2 py-0.5 bg-[#111111] text-white text-[9px] font-semibold uppercase tracking-[0.12em]">
                                Best Price
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                          <Link
                            href={`/product/${product.id}`}
                            onClick={() => setOpen(false)}
                            className="flex-1 text-center py-1.5 border border-black/20 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111] hover:border-[#111111] transition-colors"
                          >
                            View
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleTrackAffiliate(product)}
                            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-[0.12em] hover:bg-[#333333] transition-colors cursor-pointer"
                          >
                            <span>Buy</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { Heart, ExternalLink } from "lucide-react";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  badgeText?: string;
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: Product, color: string, size: string) => void;
  onTrackAffiliate: (product: Product) => void;
}

export function ProductCard({
  product,
  isSaved,
  badgeText,
  onToggleWishlist,
  onQuickAdd,
  onTrackAffiliate,
}: ProductCardProps) {
  const defaultColor = product.colors[0]?.name || "Default";
  const colorLabel = product.colors[0]?.name
    ? ` — ${product.colors[0].name}`
    : "";

  return (
    <div className="group flex flex-col bg-[#0E0E0E] overflow-hidden">
      {/* Tall Lookbook Image */}
      <Link
        href={`/product/${product.id}`}
        className="relative aspect-[3/4] bg-[#161616] overflow-hidden block"
      >
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-cover object-top contrast-[1.06] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Minimal Status Tag */}
        {(badgeText || product.isNew || product.isSale) && (
          <span
            className={`absolute left-3 top-3 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] ${
              badgeText
                ? "bg-[#0D0D0D]/85 text-[#C89F5D] border border-[#333333]"
                : product.isNew
                ? "bg-[#C89F5D] text-[#0D0D0D]"
                : "bg-white text-[#0D0D0D]"
            }`}
          >
            {badgeText || (product.isNew ? "NEW" : "SALE")}
          </span>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          aria-label="Toggle wishlist"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#0D0D0D]/75 text-white hover:text-[#C89F5D] transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${
              isSaved ? "fill-[#C89F5D] text-[#C89F5D]" : ""
            }`}
          />
        </button>

        {/* Stooky / Top-1% Fashion Hover Quick-Size + Affiliate Bar */}
        <div className="absolute inset-x-0 bottom-0 bg-[#0A0A0A]/95 border-t border-[#262626] px-3 py-2.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {product.sizes.slice(0, 4).map((size) => (
              <button
                key={size}
                type="button"
                title={`Quick add size ${size}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuickAdd(product, defaultColor, size);
                }}
                className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E5E5E5] border border-[#2E2E2E] hover:border-[#C89F5D] hover:bg-[#C89F5D] hover:text-[#0D0D0D] transition-colors whitespace-nowrap"
              >
                {size}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onTrackAffiliate(product);
            }}
            title={`Shop at ${product.partnerName}`}
            className="inline-flex items-center gap-1 bg-[#C89F5D] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0D0D0D] hover:bg-[#D9B477] transition-colors shrink-0"
          >
            <span>Buy</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </Link>

      {/* Stooky-Style Architectural Metadata Strip */}
      <div className="px-3.5 py-3.5 border-t border-[#222222] bg-[#0D0D0D]">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/product/${product.id}`}
            className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] text-white truncate hover:text-[#C89F5D] transition-colors"
          >
            {product.title}
            <span className="font-medium text-[#8E8E8E]">{colorLabel}</span>
          </Link>
          <span className="text-[9px] uppercase tracking-[0.16em] text-[#C89F5D] shrink-0 hidden sm:inline">
            {product.partnerName}
          </span>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-[#F5F5F5]">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] text-[#737373] line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((swatch) => (
              <span
                key={swatch.name}
                title={swatch.name}
                className="h-2.5 w-2.5 rounded-full border border-[#3A3A3A]"
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { ExternalLink, ShoppingBag, X, Check } from "lucide-react";
import type { Product } from "@/lib/types";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, color: string, size: string) => void;
  onTrackAffiliateClick: (product: Product) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onTrackAffiliateClick,
}: ProductModalProps) {
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const activeColor = selectedColor || product.colors[0]?.name || "Default";
  const activeSize = selectedSize || product.sizes[0] || "One Size";

  const handleAdd = () => {
    onAddToCart(product, activeColor, activeSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#FBF9F6] border border-[#E7DFD7] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center bg-[#FBF9F6]/90 text-[#231D1A] hover:text-[#93452B] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div className="relative aspect-[3/4] bg-[#EFEAE4]">
          <img
            src={product.image}
            alt={product.title}
            className="h-full w-full object-cover"
          />
          {product.isNew && (
            <span className="absolute left-3 top-3 bg-[#93452B] px-2.5 py-0.5 text-[10px] tracking-[0.14em] uppercase text-white">
              New
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col justify-between p-6 md:p-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#93452B] mb-1">
              Partner Boutique · {product.partnerName}
            </p>
            <h2 className="font-serif text-3xl text-[#231D1A] leading-tight">
              {product.title}
            </h2>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-lg font-medium text-[#231D1A]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-[#8B7E74] line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#5C5049]">
              {product.description}
            </p>

            {/* Color Swatches */}
            {product.colors.length > 0 && (
              <div className="mt-5">
                <span className="block text-[11px] uppercase tracking-[0.14em] text-[#6E625B] mb-2">
                  Color: <strong className="text-[#231D1A] font-medium">{activeColor}</strong>
                </span>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c) => {
                    const isSelected = c.name === activeColor;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        title={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        className={`h-6 w-6 rounded-full border transition-all ${
                          isSelected
                            ? "ring-2 ring-[#93452B] ring-offset-2 ring-offset-[#FBF9F6] border-transparent"
                            : "border-[#D6C9BE]"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="mt-5">
                <span className="block text-[11px] uppercase tracking-[0.14em] text-[#6E625B] mb-2">
                  Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = size === activeSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 text-xs tracking-wider border transition-colors ${
                          isSelected
                            ? "border-[#231D1A] bg-[#231D1A] text-white"
                            : "border-[#DDD3C9] bg-white text-[#231D1A] hover:border-[#93452B]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-7 space-y-2.5">
            <button
              type="button"
              onClick={() => onTrackAffiliateClick(product)}
              className="flex w-full items-center justify-center gap-2 bg-[#93452B] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#7A3721] transition-colors"
            >
              <span>Buy at {product.partnerName}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className="flex w-full items-center justify-center gap-2 border border-[#231D1A] bg-transparent px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#231D1A] hover:bg-[#231D1A] hover:text-white transition-colors"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-[#8B7E74] pt-1">
              Affiliate link · Purchases are completed directly on {product.partnerName}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

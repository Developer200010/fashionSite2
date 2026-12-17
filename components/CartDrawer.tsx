"use client";

import React from "react";
import { X, Trash2, Plus, Minus, ExternalLink, ShoppingBag } from "lucide-react";
import type { CartItem, Product } from "@/lib/types";

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, color: string, size: string, delta: number) => void;
  onRemove: (productId: string, color: string, size: string) => void;
  onTrackAffiliateClick: (product: Product) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onTrackAffiliateClick,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="fixed inset-x-0 top-0 bottom-[68px] lg:bottom-0 z-50 flex justify-end bg-black/70" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#121212] border-l border-[#2A2A2A] shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#262626] px-6 py-4 bg-[#0A0A0A]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#C89F5D]" />
            <h2 className="text-lg font-semibold tracking-wide text-white">
              Your Curated Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="text-[#A3A3A3] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#404040] stroke-[1.2] mb-3" />
              <p className="text-lg font-semibold text-white">Your bag is empty</p>
              <p className="mt-1 text-xs text-[#A3A3A3] max-w-[240px]">
                Save pieces you love here to compare or open their partner boutique links.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                className="flex gap-4 border-b border-[#242424] pb-5"
              >
                <div className="h-28 w-22 shrink-0 bg-[#1E1E1E] overflow-hidden">
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#C89F5D]">
                          {item.product.partnerName}
                        </p>
                        <h3 className="text-sm font-bold text-white">
                          {item.product.title}
                        </h3>
                      </div>
                      <button
                        onClick={() =>
                          onRemove(item.product.id, item.selectedColor, item.selectedSize)
                        }
                        aria-label="Remove item"
                        className="text-[#8E8E8E] hover:text-[#C89F5D] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#A3A3A3]">
                      {item.selectedColor} · Size {item.selectedSize}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border border-[#333333] bg-[#1A1A1A]">
                      <button
                        onClick={() =>
                          onUpdateQty(item.product.id, item.selectedColor, item.selectedSize, -1)
                        }
                        className="px-2 py-1 text-[#A3A3A3] hover:text-white"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs text-white">{item.quantity}</span>
                      <button
                        onClick={() =>
                          onUpdateQty(item.product.id, item.selectedColor, item.selectedSize, 1)
                        }
                        className="px-2 py-1 text-[#A3A3A3] hover:text-white"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onTrackAffiliateClick(item.product)}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#C89F5D] hover:underline self-start"
                  >
                    <span>Buy at {item.product.partnerName}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#262626] bg-[#161616] px-6 py-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#A3A3A3]">Estimated Total</span>
              <span className="font-semibold text-base text-white">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <p className="text-[11px] text-[#8E8E8E]">
              Each piece is fulfilled directly by its partner boutique via affiliate checkout.
            </p>
            <button
              onClick={() => {
                items.forEach((item) => onTrackAffiliateClick(item.product));
              }}
              className="flex w-full items-center justify-center gap-2 bg-[#C89F5D] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0D0D0D] hover:bg-[#D9B477] transition-colors"
            >
              <span>Open Partner Checkouts</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

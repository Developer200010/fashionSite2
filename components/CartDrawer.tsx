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
    <div className="fixed inset-x-0 top-0 bottom-[68px] lg:bottom-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#FBF9F6] border-l border-[#E7DFD7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7DFD7] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#93452B]" />
            <h2 className="font-serif text-xl tracking-wide text-[#231D1A]">
              Your Curated Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="text-[#6E625B] hover:text-[#231D1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#C9BEB4] stroke-[1.2] mb-3" />
              <p className="font-serif text-xl text-[#231D1A]">Your bag is empty</p>
              <p className="mt-1 text-xs text-[#6E625B] max-w-[240px]">
                Save pieces you love here to compare or open their partner boutique links.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                className="flex gap-4 border-b border-[#EDE6DF] pb-5"
              >
                <div className="h-28 w-22 shrink-0 bg-[#EFEAE4] overflow-hidden">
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
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#93452B]">
                          {item.product.partnerName}
                        </p>
                        <h3 className="text-sm font-medium text-[#231D1A]">
                          {item.product.title}
                        </h3>
                      </div>
                      <button
                        onClick={() =>
                          onRemove(item.product.id, item.selectedColor, item.selectedSize)
                        }
                        aria-label="Remove item"
                        className="text-[#8B7E74] hover:text-[#93452B] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6E625B]">
                      {item.selectedColor} · Size {item.selectedSize}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border border-[#DDD3C9] bg-white">
                      <button
                        onClick={() =>
                          onUpdateQty(item.product.id, item.selectedColor, item.selectedSize, -1)
                        }
                        className="px-2 py-1 text-[#5C5049] hover:text-[#231D1A]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs text-[#231D1A]">{item.quantity}</span>
                      <button
                        onClick={() =>
                          onUpdateQty(item.product.id, item.selectedColor, item.selectedSize, 1)
                        }
                        className="px-2 py-1 text-[#5C5049] hover:text-[#231D1A]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium text-[#231D1A]">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onTrackAffiliateClick(item.product)}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#93452B] hover:underline self-start"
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
          <div className="border-t border-[#E7DFD7] bg-[#F4EFEA] px-6 py-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E625B]">Estimated Total</span>
              <span className="font-medium text-base text-[#231D1A]">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <p className="text-[11px] text-[#6E625B]">
              Each piece is fulfilled directly by its partner boutique via affiliate checkout.
            </p>
            <button
              onClick={() => {
                items.forEach((item) => onTrackAffiliateClick(item.product));
              }}
              className="flex w-full items-center justify-center gap-2 bg-[#93452B] py-3 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#7A3721] transition-colors"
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

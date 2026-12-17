"use client";

import React, { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { MobileBottomNav } from "./MobileBottomNav";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";
import type { CartItem, Product } from "@/lib/types";

export function PersistentMobileNav() {
  const pathname = usePathname();
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const syncCart = useCallback(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("solene_cart") || "[]");
      setCart(Array.isArray(saved) ? saved : []);
    } catch {
      setCart([]);
    }
  }, []);

  useEffect(() => {
    setCartOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    syncCart();
    window.addEventListener("storage", syncCart);
    window.addEventListener("solene-cart-updated", syncCart);
    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("solene-cart-updated", syncCart);
    };
  }, [syncCart, pathname]);

  const ensureProductsLoaded = async () => {
    if (products.length > 0) return;
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      // ignore
    }
  };

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleUpdateQty = (
    productId: string,
    color: string,
    size: string,
    delta: number
  ) => {
    const next = cart
      .map((item) =>
        item.product.id === productId &&
        item.selectedColor === color &&
        item.selectedSize === size
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0);
    setCart(next);
    localStorage.setItem("solene_cart", JSON.stringify(next));
    window.dispatchEvent(new Event("solene-cart-updated"));
  };

  const handleRemove = (productId: string, color: string, size: string) => {
    const next = cart.filter(
      (item) =>
        !(
          item.product.id === productId &&
          item.selectedColor === color &&
          item.selectedSize === size
        )
    );
    setCart(next);
    localStorage.setItem("solene_cart", JSON.stringify(next));
    window.dispatchEvent(new Event("solene-cart-updated"));
  };

  const handleTrackAffiliateClick = (product: Product) => {
    window.open(product.affiliateUrl, "_blank", "noopener,noreferrer");
    fetch(`/api/products/${product.id}`, { method: "POST" }).catch(() => {});
  };

  return (
    <>
      <MobileBottomNav
        bagCount={bagCount}
        onNavigate={() => {
          setCartOpen(false);
          setSearchOpen(false);
        }}
        onOpenSearch={() => {
          setCartOpen(false);
          ensureProductsLoaded();
          setSearchOpen(true);
        }}
        onOpenCart={() => {
          setSearchOpen(false);
          syncCart();
          setCartOpen(true);
        }}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onTrackAffiliateClick={handleTrackAffiliateClick}
      />

      <SearchDrawer
        open={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onTrackAffiliateClick={handleTrackAffiliateClick}
      />
    </>
  );
}

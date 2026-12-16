"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  ShoppingBag,
  Check,
  Heart,
  Sparkles,
  Camera,
} from "lucide-react";
import type { CartItem, Product } from "@/lib/types";
import { CartDrawer } from "./CartDrawer";
import { SearchDrawer } from "./SearchDrawer";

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

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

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
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isSaved = wishlist.includes(product.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F6] text-[#231D1A] pb-16 lg:pb-0">
      {/* Single-line Header */}
      <header className="sticky top-0 z-30 bg-[#FBF9F6] border-b border-[#EDE6DF]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 h-16 flex items-center justify-between gap-4 whitespace-nowrap">
          <div className="flex items-center gap-4">
            <Link
              href={`/category/${product.category}`}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#5C5049] hover:text-[#93452B] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{product.category}</span>
            </Link>
          </div>

          <Link
            href="/"
            className="text-xl font-semibold tracking-[0.18em] text-[#231D1A]"
          >
            SOLÈNE
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 border border-[#DDD3C9] bg-white px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#231D1A] hover:border-[#93452B] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#93452B]" />
              <span className="hidden sm:inline">Search</span>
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

      {/* Breadcrumb */}
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 pt-6">
        <nav className="text-xs text-[#6E625B] flex items-center gap-2">
          <Link href="/" className="hover:text-[#93452B]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/category/${product.category}`}
            className="capitalize hover:text-[#93452B]"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#231D1A] font-medium truncate">
            {product.title}
          </span>
        </nav>
      </div>

      {/* Product Details Card */}
      <main className="mx-auto w-full max-w-[1280px] px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white border border-[#E7DFD7] overflow-hidden">
          {/* Edge-to-Edge High-Contrast Product Image */}
          <div className="relative aspect-[3/4] bg-[#EFEAE4] overflow-hidden">
            <img
              src={product.image}
              alt={product.title}
              className="h-full w-full object-cover contrast-[1.06]"
            />
            {product.isNew && (
              <span className="absolute left-4 top-4 bg-[#93452B] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                NEW
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Save to wishlist"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#231D1A] hover:text-[#93452B] shadow-sm"
            >
              <Heart
                className={`w-4 h-4 ${
                  isSaved ? "fill-[#93452B] text-[#93452B]" : ""
                }`}
              />
            </button>
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-between p-6 sm:p-10">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#93452B]">
                  Partner Boutique · {product.partnerName}
                </p>
                <span className="text-[11px] uppercase tracking-wider bg-[#F4EFEA] px-2.5 py-0.5 text-[#5C5049]">
                  {product.audience}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-semibold text-[#231D1A] leading-tight">
                {product.title}
              </h1>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-[#231D1A]">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-base text-[#8B7E74] line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#4E443E]">
                {product.description}
              </p>

              {/* Color Swatches */}
              {product.colors.length > 0 && (
                <div className="mt-6">
                  <span className="block text-xs uppercase tracking-[0.14em] text-[#6E625B] mb-2.5">
                    Color: <strong className="text-[#231D1A]">{selectedColor}</strong>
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
                          className={`h-7 w-7 rounded-full border transition-all ${
                            active
                              ? "ring-2 ring-[#93452B] ring-offset-2 ring-offset-white border-transparent"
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
                <div className="mt-6">
                  <span className="block text-xs uppercase tracking-[0.14em] text-[#6E625B] mb-2.5">
                    Size: <strong className="text-[#231D1A]">{selectedSize}</strong>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => {
                      const active = size === selectedSize;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-4 py-2 text-xs font-medium border transition-colors ${
                            active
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

              {/* Season & Tags */}
              <div className="mt-6 pt-5 border-t border-[#EDE6DF] flex flex-wrap gap-2">
                {product.season.map((s) => (
                  <span
                    key={s}
                    className="bg-[#F4EFEA] px-2.5 py-1 text-[11px] uppercase tracking-wider text-[#5C5049]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={() => handleTrackAffiliateClick(product)}
                className="flex w-full items-center justify-center gap-2 bg-[#93452B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#7A3721] transition-colors"
              >
                <span>Buy at {product.partnerName}</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleMainAdd}
                className="flex w-full items-center justify-center gap-2 border border-[#231D1A] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#231D1A] hover:bg-[#231D1A] hover:text-white transition-colors"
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

              <p className="text-[11px] text-center text-[#7D7067]">
                Affiliate link · Checkout is completed directly on {product.partnerName}.
              </p>
            </div>
          </div>
        </div>

        {/* Similar Products Section */}
        <section className="mt-16">
          <div className="text-center mb-9">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[0.08em] uppercase text-[#231D1A]">
              SIMILAR PRODUCTS
            </h2>
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <span className="h-[1px] w-16 bg-[#DDD3C9]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#93452B]" />
              <span className="h-[1px] w-16 bg-[#DDD3C9]" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {similarProducts.map((sim) => {
              const simSaved = wishlist.includes(sim.id);
              return (
                <div
                  key={sim.id}
                  className="group flex flex-col bg-white border border-[#EDE6DF] overflow-hidden transition-shadow duration-200 hover:shadow-md"
                >
                  <Link
                    href={`/product/${sim.id}`}
                    className="relative aspect-[3/4] bg-[#EFEAE4] overflow-hidden block"
                  >
                    <img
                      src={sim.image}
                      alt={sim.title}
                      className="h-full w-full object-cover contrast-[1.05] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                    {sim.isNew && (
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
                        toggleWishlist(sim.id);
                      }}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#4E443E] hover:text-[#93452B]"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          simSaved ? "fill-[#93452B] text-[#93452B]" : ""
                        }`}
                      />
                    </button>
                  </Link>

                  <div className="p-3 text-center">
                    <Link
                      href={`/product/${sim.id}`}
                      className="block text-sm font-bold text-[#231D1A] truncate hover:text-[#93452B]"
                    >
                      {sim.title}
                    </Link>
                    <p className="mt-0.5 text-xs font-semibold text-[#231D1A]">
                      ${sim.price.toFixed(2)}
                    </p>
                    <div className="mt-2 flex items-center justify-center gap-1.5">
                      {sim.colors.slice(0, 4).map((swatch) => (
                        <span
                          key={swatch.name}
                          title={swatch.name}
                          className="h-3 w-3 rounded-full border border-[#D8CEC4]"
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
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

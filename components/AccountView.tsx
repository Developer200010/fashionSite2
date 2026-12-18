"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, User, Heart, ShoppingBag } from "lucide-react";
import type { CartItem, Product } from "@/lib/types";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface AccountViewProps {
  user: UserProfile;
  allProducts: Product[];
}

export function AccountView({ user, allProducts }: AccountViewProps) {
  const router = useRouter();
  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const savedWishIds: string[] = JSON.parse(
        localStorage.getItem("solene_wishlist") || "[]"
      );
      const savedCart: CartItem[] = JSON.parse(
        localStorage.getItem("solene_cart") || "[]"
      );
      setSavedProducts(allProducts.filter((p) => savedWishIds.includes(p.id)));
      setCart(savedCart);
    } catch {
      // ignore
    }
  }, [allProducts]);

  const handleLogout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.push("/login");
    router.refresh();
  };

  const bagSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0D0D] text-white pb-20 lg:pb-0">
      <header className="border-b border-[#222222] bg-[#0A0A0A] font-poppins">
        <div className="w-full px-5 sm:px-10 h-[76px] flex items-center justify-between">
          <Link
            href="/"
            className="hidden lg:inline-flex items-center gap-2 text-sm lg:text-base font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Storefront</span>
          </Link>
          <div className="w-16 lg:hidden" />

          <Link
            href="/"
            className="flex items-center gap-2.5 text-2xl sm:text-[26px] font-semibold tracking-[0.18em] text-white uppercase"
          >
            <span className="text-[#C89F5D] text-2xl leading-none">✦</span>
            <span>SOLÈNE <span className="font-normal text-[#C89F5D]">LUXE</span></span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-sm lg:text-base font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-4 sm:px-8 py-10 space-y-10">
        {/* Profile Details Card */}
        <section className="bg-[#161616] border border-[#262626] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-[#242424] border border-[#383838] flex items-center justify-center text-[#C89F5D]">
              <User className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#C89F5D]">
                Customer Profile
              </p>
              <h1 className="text-2xl font-semibold text-white">
                {user.name}
              </h1>
              <p className="text-xs text-[#A3A3A3] mt-0.5">
                {user.email} · Member since{" "}
                {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="border border-[#2E2E2E] bg-[#1C1C1C] px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-white">
                {savedProducts.length}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                Saved
              </p>
            </div>
            <div className="border border-[#2E2E2E] bg-[#1C1C1C] px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-white">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                In Bag (${bagSubtotal.toFixed(0)})
              </p>
            </div>
          </div>
        </section>

        {/* Saved Products */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Heart className="w-4 h-4 text-[#C89F5D]" />
            <h2 className="text-lg font-semibold uppercase tracking-[0.08em] text-white">
              Your Saved Pieces
            </h2>
          </div>

          {savedProducts.length === 0 ? (
            <div className="bg-[#161616] border border-[#262626] p-8 text-center">
              <p className="text-sm text-[#A3A3A3]">
                You haven&apos;t saved any pieces yet.
              </p>
              <Link
                href="/"
                className="mt-4 inline-block bg-[#C89F5D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0D0D0D] hover:bg-[#D9B477]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
              {savedProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="group bg-[#161616] border border-[#262626] overflow-hidden hover:border-[#C89F5D]/50 transition-colors"
                >
                  <div className="aspect-[3/4] bg-[#1E1E1E] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-full w-full object-cover contrast-[1.06] group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3 text-center">
                    <p className="text-sm font-bold text-white truncate">
                      {product.title}
                    </p>
                    <p className="text-xs font-semibold text-[#E5E5E5] mt-0.5">
                      ${product.price.toFixed(2)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Bag Summary */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <ShoppingBag className="w-4 h-4 text-[#C89F5D]" />
            <h2 className="text-lg font-semibold uppercase tracking-[0.08em] text-white">
              Your Bag
            </h2>
          </div>

          {cart.length === 0 ? (
            <div className="bg-[#161616] border border-[#262626] p-8 text-center">
              <p className="text-sm text-[#A3A3A3]">Your bag is currently empty.</p>
            </div>
          ) : (
            <div className="bg-[#161616] border border-[#262626] divide-y divide-[#242424]">
              {cart.map((item) => (
                <Link
                  key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                  href={`/product/${item.product.id}`}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-[#1C1C1C]"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.product.image}
                      alt={item.product.title}
                      className="h-16 w-12 object-cover bg-[#1E1E1E]"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">
                        {item.product.title}
                      </p>
                      <p className="text-xs text-[#A3A3A3]">
                        {item.selectedColor} · Size {item.selectedSize} · Qty{" "}
                        {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-white">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

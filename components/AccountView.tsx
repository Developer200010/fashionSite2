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
    <div className="min-h-screen flex flex-col bg-[#FBF9F6] text-[#231D1A] pb-20 lg:pb-0">
      <header className="border-b border-[#EDE6DF] bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="hidden lg:inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#5C5049] hover:text-[#93452B] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </Link>
          <div className="w-16 lg:hidden" />

          <Link
            href="/"
            className="text-xl font-semibold tracking-[0.18em] text-[#231D1A]"
          >
            SOLÈNE
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#5C5049] hover:text-[#93452B] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-4 sm:px-8 py-10 space-y-10">
        {/* Profile Details Card */}
        <section className="bg-white border border-[#E7DFD7] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-[#F4EFEA] border border-[#E2D6CA] flex items-center justify-center text-[#93452B]">
              <User className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#93452B]">
                Customer Profile
              </p>
              <h1 className="text-2xl font-semibold text-[#231D1A]">
                {user.name}
              </h1>
              <p className="text-xs text-[#6E625B] mt-0.5">
                {user.email} · Member since{" "}
                {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="border border-[#E7DFD7] bg-[#FBF9F6] px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-[#231D1A]">
                {savedProducts.length}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[#6E625B]">
                Saved
              </p>
            </div>
            <div className="border border-[#E7DFD7] bg-[#FBF9F6] px-4 py-2.5 text-center">
              <p className="text-xs font-semibold text-[#231D1A]">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[#6E625B]">
                In Bag (${bagSubtotal.toFixed(0)})
              </p>
            </div>
          </div>
        </section>

        {/* Saved Products */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Heart className="w-4 h-4 text-[#93452B]" />
            <h2 className="text-lg font-semibold uppercase tracking-[0.08em] text-[#231D1A]">
              Your Saved Pieces
            </h2>
          </div>

          {savedProducts.length === 0 ? (
            <div className="bg-white border border-[#E7DFD7] p-8 text-center">
              <p className="text-sm text-[#6E625B]">
                You haven&apos;t saved any pieces yet.
              </p>
              <Link
                href="/"
                className="mt-4 inline-block bg-[#93452B] px-6 py-2.5 text-xs uppercase tracking-[0.14em] text-white hover:bg-[#7A3721]"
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
                  className="group bg-white border border-[#EDE6DF] overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[3/4] bg-[#EFEAE4] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-full w-full object-cover contrast-[1.06] group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3 text-center">
                    <p className="text-sm font-bold text-[#231D1A] truncate">
                      {product.title}
                    </p>
                    <p className="text-xs font-semibold text-[#231D1A] mt-0.5">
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
            <ShoppingBag className="w-4 h-4 text-[#93452B]" />
            <h2 className="text-lg font-semibold uppercase tracking-[0.08em] text-[#231D1A]">
              Your Bag
            </h2>
          </div>

          {cart.length === 0 ? (
            <div className="bg-white border border-[#E7DFD7] p-8 text-center">
              <p className="text-sm text-[#6E625B]">Your bag is currently empty.</p>
            </div>
          ) : (
            <div className="bg-white border border-[#E7DFD7] divide-y divide-[#EDE6DF]">
              {cart.map((item) => (
                <Link
                  key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}`}
                  href={`/product/${item.product.id}`}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-[#FBF9F6]"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.product.image}
                      alt={item.product.title}
                      className="h-16 w-12 object-cover bg-[#EFEAE4]"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#231D1A]">
                        {item.product.title}
                      </p>
                      <p className="text-xs text-[#6E625B]">
                        {item.selectedColor} · Size {item.selectedSize} · Qty{" "}
                        {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-[#231D1A]">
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

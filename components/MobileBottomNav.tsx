"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";

interface MobileBottomNavProps {
  bagCount: number;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export function MobileBottomNav({
  bagCount,
  onOpenSearch,
  onOpenCart,
}: MobileBottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-[60] lg:hidden bg-[#FBF9F6] border-t border-[#E7DFD7] px-2 py-2"
    >
      <div className="grid grid-cols-5 items-center text-center">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase transition-colors ${
            pathname === "/" ? "text-[#93452B] font-semibold" : "text-[#5C5049]"
          }`}
        >
          <Home className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Home</span>
        </Link>

        <Link
          href="/products"
          className={`flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase transition-colors ${
            pathname === "/products" || pathname.startsWith("/category") || pathname.startsWith("/shop")
              ? "text-[#93452B] font-semibold"
              : "text-[#5C5049]"
          }`}
        >
          <LayoutGrid className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Shop</span>
        </Link>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase text-[#5C5049] hover:text-[#93452B] transition-colors"
        >
          <Search className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase text-[#5C5049] hover:text-[#93452B] transition-colors"
        >
          <div className="relative">
            <ShoppingBag className="w-6 h-6 stroke-[1.7] mb-1" />
            <span className="absolute -right-2 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#93452B] text-[10px] font-semibold text-white">
              {bagCount}
            </span>
          </div>
          <span>Bag</span>
        </button>

        <Link
          href="/account"
          className={`flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase transition-colors ${
            pathname === "/account" || pathname === "/login"
              ? "text-[#93452B] font-semibold"
              : "text-[#5C5049]"
          }`}
        >
          <User className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Account</span>
        </Link>
      </div>
    </nav>
  );
}

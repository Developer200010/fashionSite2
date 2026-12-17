"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";

interface MobileBottomNavProps {
  bagCount: number;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onNavigate?: () => void;
}

export function MobileBottomNav({
  bagCount,
  onOpenSearch,
  onOpenCart,
  onNavigate,
}: MobileBottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-[60] lg:hidden bg-[#0A0A0A] border-t border-[#242424] px-2 py-2"
    >
      <div className="grid grid-cols-5 items-center text-center">
        <Link
          href="/"
          onClick={onNavigate}
          className={`flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase transition-colors ${
            pathname === "/" ? "text-[#C89F5D] font-semibold" : "text-[#A3A3A3]"
          }`}
        >
          <Home className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Home</span>
        </Link>

        <Link
          href="/products"
          onClick={onNavigate}
          className={`flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase transition-colors ${
            pathname === "/products" || pathname.startsWith("/category") || pathname.startsWith("/shop")
              ? "text-[#C89F5D] font-semibold"
              : "text-[#A3A3A3]"
          }`}
        >
          <LayoutGrid className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Shop</span>
        </Link>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase text-[#A3A3A3] hover:text-[#C89F5D] transition-colors"
        >
          <Search className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase text-[#A3A3A3] hover:text-[#C89F5D] transition-colors"
        >
          <div className="relative">
            <ShoppingBag className="w-6 h-6 stroke-[1.7] mb-1" />
            <span className="absolute -right-2 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C89F5D] text-[10px] font-bold text-[#0D0D0D]">
              {bagCount}
            </span>
          </div>
          <span>Bag</span>
        </button>

        <Link
          href="/account"
          onClick={onNavigate}
          className={`flex flex-col items-center justify-center py-1 text-xs font-medium tracking-wide uppercase transition-colors ${
            pathname === "/account" || pathname === "/login"
              ? "text-[#C89F5D] font-semibold"
              : "text-[#A3A3A3]"
          }`}
        >
          <User className="w-6 h-6 stroke-[1.7] mb-1" />
          <span>Account</span>
        </Link>
      </div>
    </nav>
  );
}

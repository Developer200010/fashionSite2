"use client";

import React, { useEffect, useState } from "react";
import { Palette, Check, X } from "lucide-react";

export type ThemeId =
  | "obsidian-gold"
  | "monochrome"
  | "nike-volt"
  | "hm-crimson"
  | "atelier-emerald";

interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  bgSwatch: string;
  accentSwatch: string;
}

const THEMES: ThemeOption[] = [
  {
    id: "nike-volt",
    name: "Nike Kinetic",
    subtitle: "Default · Carbon & Electric Volt",
    bgSwatch: "#0F0F10",
    accentSwatch: "#D4FF00",
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Gold",
    subtitle: "Solène · Black & Champagne",
    bgSwatch: "#0A0A0A",
    accentSwatch: "#C89F5D",
  },
  {
    id: "monochrome",
    name: "Monochrome",
    subtitle: "Zara / COS · Black & White",
    bgSwatch: "#FFFFFF",
    accentSwatch: "#111111",
  },
  {
    id: "hm-crimson",
    name: "H&M Editorial",
    subtitle: "H&M · Alabaster & Crimson",
    bgSwatch: "#FAF9F8",
    accentSwatch: "#E50010",
  },
  {
    id: "atelier-emerald",
    name: "Atelier Emerald",
    subtitle: "Bottega · Deep Forest & Brass",
    bgSwatch: "#0B1612",
    accentSwatch: "#34A874",
  },
];

export function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<ThemeId>("nike-volt");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("solene_theme") as ThemeId | null;
      if (saved && THEMES.some((t) => t.id === saved)) {
        setActiveTheme(saved);
        document.documentElement.setAttribute("data-theme", saved);
      } else {
        document.documentElement.setAttribute("data-theme", "nike-volt");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "nike-volt");
    }
  }, []);

  const handleSelectTheme = (id: ThemeId) => {
    setActiveTheme(id);
    document.documentElement.setAttribute("data-theme", id);
    try {
      localStorage.setItem("solene_theme", id);
    } catch {
      // ignore
    }
    setOpen(false);
  };

  const current = THEMES.find((t) => t.id === activeTheme) || THEMES[0];

  return (
    <div
      data-theme-switcher="true"
      className="fixed right-4 sm:right-6 bottom-20 lg:bottom-6 z-50 flex flex-col items-end gap-3"
    >
      {open && (
        <div
          role="dialog"
          aria-label="Choose Storefront Theme"
          className="w-72 rounded-2xl bg-[#141414] border border-white/15 shadow-2xl p-3 text-[#F5F3EF] backdrop-blur-xl"
        >
          <div className="flex items-center justify-between px-2 pb-2.5 mb-2 border-b border-white/10">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C89F5D]">
              Select Theme (5)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close theme switcher"
              className="text-[#9A9690] hover:text-white p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            {THEMES.map((theme) => {
              const selected = theme.id === activeTheme;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => handleSelectTheme(theme.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                    selected
                      ? "bg-white/10 border border-[#C89F5D]/60"
                      : "hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-7 h-7 rounded-full shrink-0 border border-white/25 flex items-center justify-center overflow-hidden"
                      style={{ backgroundColor: theme.bgSwatch }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: theme.accentSwatch }}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {theme.name}
                      </p>
                      <p className="text-[10px] text-[#9A9690] truncate">
                        {theme.subtitle}
                      </p>
                    </div>
                  </div>
                  {selected && (
                    <Check className="w-4 h-4 text-[#C89F5D] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating Right-Side "Theme" Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Theme"
        className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#111111]/95 backdrop-blur-md border border-[#C89F5D]/60 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F3EF] shadow-2xl hover:border-[#C89F5D] hover:scale-[1.03] transition-all cursor-pointer"
      >
        <span
          className="w-3 h-3 rounded-full border border-white/30"
          style={{ backgroundColor: current.accentSwatch }}
        />
        <Palette className="w-4 h-4 text-[#C89F5D]" />
        <span>Theme</span>
      </button>
    </div>
  );
}

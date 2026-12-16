"use client";

import React from "react";
import { X, RotateCcw } from "lucide-react";

export interface FilterState {
  sizes: string[];
  colors: string[];
  audience: string;
  category: string;
  season: string;
  partner: string;
  minPrice: string;
  maxPrice: string;
  sortBy: "featured" | "price-asc" | "price-desc" | "popular";
}

export const DEFAULT_FILTERS: FilterState = {
  sizes: [],
  colors: [],
  audience: "all",
  category: "all",
  season: "all",
  partner: "all",
  minPrice: "",
  maxPrice: "",
  sortBy: "featured",
};

interface FilterSidePanelProps {
  open: boolean;
  filters: FilterState;
  availableSizes: string[];
  availableColors: { name: string; hex: string }[];
  availablePartners: string[];
  availableCategories?: string[];
  hideAudienceFilter?: boolean;
  resultCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onClose: () => void;
}

export function FilterSidePanel({
  open,
  filters,
  availableSizes,
  availableColors,
  availablePartners,
  availableCategories,
  hideAudienceFilter = false,
  resultCount,
  onChange,
  onReset,
  onClose,
}: FilterSidePanelProps) {
  if (!open) return null;

  const toggleSize = (size: string) => {
    const next = filters.sizes.includes(size)
      ? filters.sizes.filter((s) => s !== size)
      : [...filters.sizes, size];
    onChange({ ...filters, sizes: next });
  };

  const toggleColor = (colorName: string) => {
    const next = filters.colors.includes(colorName)
      ? filters.colors.filter((c) => c !== colorName)
      : [...filters.colors, colorName];
    onChange({ ...filters, colors: next });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-sm flex-col bg-[#FBF9F6] border-l border-[#E7DFD7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7DFD7] px-6 py-4 bg-white">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#231D1A]">
            Filter &amp; Sort
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="text-[#6E625B] hover:text-[#231D1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Sort By */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
              Sort By
            </h3>
            <select
              value={filters.sortBy}
              onChange={(e) =>
                onChange({
                  ...filters,
                  sortBy: e.target.value as FilterState["sortBy"],
                })
              }
              className="w-full border border-[#D8CEC4] bg-white px-3 py-2 text-xs text-[#231D1A] focus:border-[#93452B] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {/* Size */}
          {availableSizes.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
                Size
              </h3>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const active = filters.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`px-3 py-1.5 text-xs border transition-colors ${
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

          {/* Color */}
          {availableColors.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
                Color
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {availableColors.map((c) => {
                  const active = filters.colors.includes(c.name);
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => toggleColor(c.name)}
                      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs transition-colors ${
                        active
                          ? "border-[#93452B] bg-[#93452B]/10 text-[#93452B] font-medium"
                          : "border-[#DDD3C9] bg-white text-[#4E443E] hover:border-[#93452B]"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-[#D6C9BE]"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price Range */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
              Price Range (USD)
            </h3>
            <div className="grid grid-cols-2 gap-2.5 mb-2.5">
              <input
                type="number"
                min="0"
                placeholder="Min $"
                value={filters.minPrice}
                onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
                className="border border-[#D8CEC4] bg-white px-3 py-2 text-xs text-[#231D1A] focus:border-[#93452B] focus:outline-none"
              />
              <input
                type="number"
                min="0"
                placeholder="Max $"
                value={filters.maxPrice}
                onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
                className="border border-[#D8CEC4] bg-white px-3 py-2 text-xs text-[#231D1A] focus:border-[#93452B] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Under $150", min: "", max: "150" },
                { label: "$150 – $225", min: "150", max: "225" },
                { label: "$225+", min: "225", max: "" },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...filters,
                      minPrice: preset.min,
                      maxPrice: preset.max,
                    })
                  }
                  className="border border-[#E2D8CE] bg-[#F4EFEA] px-2.5 py-1 text-[11px] text-[#4E443E] hover:border-[#93452B] hover:text-[#93452B]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category (shown on Audience pages) */}
          {availableCategories && availableCategories.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
                Category
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ ...filters, category: "all" })}
                  className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
                    filters.category === "all"
                      ? "border-[#93452B] bg-[#93452B] text-white"
                      : "border-[#DDD3C9] bg-white text-[#4E443E] hover:border-[#93452B]"
                  }`}
                >
                  All
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onChange({ ...filters, category: cat })}
                    className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
                      filters.category === cat
                        ? "border-[#93452B] bg-[#93452B] text-white"
                        : "border-[#DDD3C9] bg-white text-[#4E443E] hover:border-[#93452B]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Audience */}
          {!hideAudienceFilter && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
                Department
              </h3>
              <div className="flex flex-wrap gap-2">
                {["all", "women", "men", "kids"].map((aud) => (
                  <button
                    key={aud}
                    type="button"
                    onClick={() => onChange({ ...filters, audience: aud })}
                    className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
                      filters.audience === aud
                        ? "border-[#93452B] bg-[#93452B] text-white"
                        : "border-[#DDD3C9] bg-white text-[#4E443E] hover:border-[#93452B]"
                    }`}
                  >
                    {aud === "all" ? "All" : aud}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Season */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
              Season
            </h3>
            <select
              value={filters.season}
              onChange={(e) => onChange({ ...filters, season: e.target.value })}
              className="w-full border border-[#D8CEC4] bg-white px-3 py-2 text-xs text-[#231D1A] focus:border-[#93452B] focus:outline-none"
            >
              <option value="all">All Seasons</option>
              <option value="winter">Winter</option>
              <option value="autumn">Autumn</option>
              <option value="spring">Spring</option>
              <option value="summer">Summer</option>
            </select>
          </div>

          {/* Partner Store */}
          {availablePartners.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231D1A] mb-2.5">
                Partner Boutique
              </h3>
              <select
                value={filters.partner}
                onChange={(e) => onChange({ ...filters, partner: e.target.value })}
                className="w-full border border-[#D8CEC4] bg-white px-3 py-2 text-xs text-[#231D1A] focus:border-[#93452B] focus:outline-none"
              >
                <option value="all">All Partners</option>
                {availablePartners.map((partner) => (
                  <option key={partner} value={partner}>
                    {partner}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#E7DFD7] bg-white px-6 py-4 flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 border border-[#DDD3C9] px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-[#4E443E] hover:border-[#231D1A] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-[#93452B] py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#7A3721] transition-colors"
          >
            Show Results ({resultCount})
          </button>
        </div>
      </aside>
    </div>
  );
}

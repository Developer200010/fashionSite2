"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Search, Sparkles, Camera, X, Upload, ExternalLink, Loader2 } from "lucide-react";
import type { Product, AISearchResult, ImageSearchMatch } from "@/lib/types";

interface SearchDrawerProps {
  open: boolean;
  products: Product[];
  initialQuery?: string;
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
  onTrackAffiliateClick: (product: Product) => void;
}

type SearchMode = "text" | "ai" | "image";

const AI_EXAMPLES = [
  "I want a cloth for winter",
  "Evening dress under $220",
  "Tailored pieces for office",
];

function extractDominantColorsFromImage(file: File): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(["#D5C3B0"]);
        return;
      }
      const size = 24;
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;

      const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // Ignore near-white studio background pixels when possible
        if (r > 240 && g > 240 && b > 240) continue;
        const qr = Math.round(r / 32) * 32;
        const qg = Math.round(g / 32) * 32;
        const qb = Math.round(b / 32) * 32;
        const key = `${qr},${qg},${qb}`;
        const prev = buckets.get(key) || { count: 0, r: 0, g: 0, b: 0 };
        buckets.set(key, {
          count: prev.count + 1,
          r: prev.r + r,
          g: prev.g + g,
          b: prev.b + b,
        });
      }

      const sorted = Array.from(buckets.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 3)
        .map((bucket) => {
          const avgR = Math.round(bucket.r / bucket.count);
          const avgG = Math.round(bucket.g / bucket.count);
          const avgB = Math.round(bucket.b / bucket.count);
          return (
            "#" +
            [avgR, avgG, avgB]
              .map((v) => Math.min(255, Math.max(0, v)).toString(16).padStart(2, "0"))
              .join("")
          );
        });

      URL.revokeObjectURL(url);
      resolve(sorted.length > 0 ? sorted : ["#D5C3B0"]);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(["#D5C3B0"]);
    };
    img.src = url;
  });
}

export function SearchDrawer({
  open,
  products,
  initialQuery = "",
  onClose,
  onSelectProduct,
  onTrackAffiliateClick,
}: SearchDrawerProps) {
  const [mode, setMode] = useState<SearchMode>("text");
  const [textQuery, setTextQuery] = useState(initialQuery);
  const [aiQuery, setAiQuery] = useState("");

  useEffect(() => {
    if (open && initialQuery.trim()) {
      setMode("text");
      setTextQuery(initialQuery);
    }
  }, [open, initialQuery]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AISearchResult | null>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageColors, setImageColors] = useState<string[]>([]);
  const [imageMatches, setImageMatches] = useState<ImageSearchMatch[]>([]);
  const [imageLoading, setImageLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const textResults = textQuery.trim()
    ? products.filter((p) => {
        const q = textQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.partnerName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.season.some((s) => s.toLowerCase().includes(q))
        );
      })
    : products;

  const runAiSearch = async (promptText: string) => {
    const query = promptText.trim();
    if (!query) return;
    setAiQuery(query);
    setAiLoading(true);
    try {
      const res = await fetch("/api/search/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (res.ok) {
        const data: AISearchResult = await res.json();
        setAiResult(data);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    setImageLoading(true);
    setImagePreview(URL.createObjectURL(file));
    try {
      const colors = await extractDominantColorsFromImage(file);
      setImageColors(colors);
      const res = await fetch("/api/search/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ colors, fileName: file.name }),
      });
      if (res.ok) {
        const data = await res.json();
        setImageMatches(data.matches || []);
      }
    } finally {
      setImageLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-white/80 backdrop-blur-2xl flex flex-col"
      onClick={onClose}
    >
      <div
        className="w-full h-full flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Mode Tabs (Full Width) */}
        <div className="flex items-center justify-between gap-2 border-b border-[#262626] px-4 sm:px-8 py-4 bg-[#0A0A0A]/90 backdrop-blur-md">
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setMode("text")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                mode === "text"
                  ? "bg-white text-[#0D0D0D]"
                  : "bg-[#1A1A1A] text-[#CCCCCC] border border-[#2E2E2E] hover:border-[#C89F5D]"
              }`}
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("ai")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                mode === "ai"
                  ? "bg-[#C89F5D] text-[#0D0D0D]"
                  : "bg-[#1A1A1A] text-[#CCCCCC] border border-[#2E2E2E] hover:border-[#C89F5D]"
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>AI Style</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("image")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                mode === "image"
                  ? "bg-white text-[#0D0D0D]"
                  : "bg-[#1A1A1A] text-[#CCCCCC] border border-[#2E2E2E] hover:border-[#C89F5D]"
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>Visual</span>
            </button>
          </div>

          <button
            onClick={onClose}
            aria-label="Close search"
            className="text-[#A3A3A3] hover:text-white transition-colors shrink-0 p-1.5 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Full-Width Large Search Input Area */}
        <div className="px-4 sm:px-8 py-5 sm:py-6 border-b border-[#242424] bg-[#0A0A0A]/80 backdrop-blur-md">
          {mode === "text" && (
            <div className="relative w-full">
              <Search className="w-5 h-5 text-[#8E8E8E] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                placeholder="Search dresses, wool coats, leather bags, partner stores..."
                autoFocus
                className="w-full border border-[#2E2E2E] bg-[#1A1A1A] pl-12 pr-5 py-4 sm:py-5 text-base sm:text-xl text-white placeholder:text-[#7A7A7A] focus:border-[#C89F5D] focus:outline-none"
              />
            </div>
          )}

          {mode === "ai" && (
            <div className="w-full">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAiSearch(aiQuery);
                }}
                className="flex gap-3"
              >
                <div className="relative flex-1">
                  <Sparkles className="w-5 h-5 text-[#C89F5D] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    placeholder="Ask our stylist: e.g. 'I want a cloth for winter' or 'dinner outfit under $220'"
                    autoFocus
                    className="w-full border border-[#2E2E2E] bg-[#1A1A1A] pl-12 pr-5 py-4 sm:py-5 text-base sm:text-xl text-white placeholder:text-[#7A7A7A] focus:border-[#C89F5D] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="bg-[#C89F5D] px-6 sm:px-8 py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#0D0D0D] hover:bg-[#D9B477] transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
                >
                  {aiLoading ? "Styling..." : "Ask AI"}
                </button>
              </form>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#8E8E8E]">
                  Try:
                </span>
                {AI_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => runAiSearch(example)}
                    className="border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-1.5 text-xs text-[#CCCCCC] hover:border-[#C89F5D] hover:text-[#C89F5D] transition-colors cursor-pointer"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === "image" && (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-1 w-full items-center justify-center gap-3 border border-dashed border-[#383838] bg-[#1A1A1A] px-6 py-6 text-sm sm:text-base text-[#CCCCCC] hover:border-[#C89F5D] hover:text-[#C89F5D] transition-colors cursor-pointer"
              >
                <Upload className="w-5 h-5" />
                <span>Upload an outfit or garment photo to find visual matches</span>
              </button>

              {imagePreview && (
                <div className="flex items-center gap-3 border border-[#2E2E2E] bg-[#1A1A1A] p-2">
                  <img
                    src={imagePreview}
                    alt="Uploaded query"
                    className="h-14 w-12 object-cover"
                  />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#A3A3A3] mb-1">
                      Detected Palette
                    </p>
                    <div className="flex gap-1.5">
                      {imageColors.map((hex, i) => (
                        <span
                          key={`${hex}-${i}`}
                          className="h-4 w-4 rounded-full border border-[#3A3A3A]"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Full-Width Results Grid */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-24 lg:pb-10">
          {mode === "text" && (
            <>
              <p className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-5">
                {textQuery.trim()
                  ? `${textResults.length} matching pieces`
                  : `All Curated Pieces (${textResults.length})`}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                {textResults.map((p) => (
                  <div key={p.id} className="group text-left">
                    <Link
                      href={`/product/${p.id}`}
                      onClick={() => onClose()}
                      className="relative aspect-[3/4] bg-[#1E1E1E] overflow-hidden block"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-full w-full object-cover contrast-[1.05] transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <h4 className="mt-2.5 text-sm font-bold text-white truncate">
                      {p.title}
                    </h4>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-semibold text-[#E5E5E5]">
                        ${p.price.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onTrackAffiliateClick(p)}
                        className="text-xs font-semibold uppercase tracking-wider text-[#C89F5D] hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>{p.partnerName}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {textResults.length === 0 && (
                <p className="text-sm text-[#A3A3A3] text-center py-8">
                  No exact matches found. Try switching to AI Stylist for natural language matching.
                </p>
              )}
            </>
          )}

          {mode === "ai" && (
            <div>
              {aiLoading ? (
                <div className="flex items-center justify-center py-12 text-[#C89F5D] gap-2 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Curating wardrobe recommendations...</span>
                </div>
              ) : aiResult ? (
                <>
                  <div className="mb-5 border-l-2 border-[#C89F5D] bg-[#1A1A1A] px-4 py-3">
                    <p className="text-sm font-semibold text-white">{aiResult.summary}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {aiResult.products.map((p) => (
                      <div key={p.id} className="group">
                        <Link
                          href={`/product/${p.id}`}
                          onClick={() => onClose()}
                          className="relative aspect-[3/4] bg-[#1E1E1E] overflow-hidden block"
                        >
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-full w-full object-cover contrast-[1.05] transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </Link>
                        <h4 className="mt-2.5 text-sm font-bold text-white truncate">
                          {p.title}
                        </h4>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm font-semibold text-[#E5E5E5]">
                            ${p.price.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onTrackAffiliateClick(p)}
                            className="text-xs font-semibold uppercase tracking-wider text-[#C89F5D] hover:underline inline-flex items-center gap-0.5"
                          >
                            <span>Buy</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#A3A3A3] text-center py-8">
                  Describe what you are dressing for — season, fabric, occasion, or budget — and we will curate matching affiliate pieces.
                </p>
              )}
            </div>
          )}

          {mode === "image" && (
            <div>
              {imageLoading ? (
                <div className="flex items-center justify-center py-12 text-[#C89F5D] gap-2 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing garment tones &amp; silhouette...</span>
                </div>
              ) : imageMatches.length > 0 ? (
                <>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3] mb-4">
                    Closest Visual &amp; Tone Matches
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {imageMatches.map(({ product: p, similarity, matchedColor }) => (
                      <div key={p.id} className="group">
                        <Link
                          href={`/product/${p.id}`}
                          onClick={() => onClose()}
                          className="relative aspect-[3/4] bg-[#1E1E1E] overflow-hidden block"
                        >
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-full w-full object-cover contrast-[1.05] transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <span className="absolute left-2 top-2 bg-[#0D0D0D]/85 px-2 py-0.5 text-[10px] tracking-wider text-[#C89F5D]">
                            {similarity}% Match
                          </span>
                        </Link>
                        <h4 className="mt-2.5 text-sm font-bold text-white truncate">
                          {p.title}
                        </h4>
                        <p className="text-sm font-semibold text-[#E5E5E5] mt-0.5">
                          ${p.price.toFixed(2)} ·{" "}
                          <span className="font-normal text-[#A3A3A3]">{matchedColor}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#A3A3A3] text-center py-8">
                  Upload any fashion photo above to find pieces in our curated catalog with matching color tones.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

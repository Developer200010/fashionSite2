"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { Search, Sparkles, Camera, X, Upload, ExternalLink, Loader2 } from "lucide-react";
import type { Product, AISearchResult, ImageSearchMatch } from "@/lib/types";

interface SearchDrawerProps {
  open: boolean;
  products: Product[];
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
  onClose,
  onSelectProduct,
  onTrackAffiliateClick,
}: SearchDrawerProps) {
  const [mode, setMode] = useState<SearchMode>("text");
  const [textQuery, setTextQuery] = useState("");
  const [aiQuery, setAiQuery] = useState("");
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
    : products.slice(0, 5);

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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-12 md:pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#FBF9F6] border border-[#E7DFD7] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Mode Tabs */}
        <div className="flex items-center justify-between border-b border-[#E7DFD7] px-6 py-4 bg-[#F4EFEA]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("text")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                mode === "text"
                  ? "bg-[#231D1A] text-white"
                  : "bg-white text-[#5C5049] border border-[#DDD3C9] hover:border-[#93452B]"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("ai")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                mode === "ai"
                  ? "bg-[#93452B] text-white"
                  : "bg-white text-[#5C5049] border border-[#DDD3C9] hover:border-[#93452B]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Stylist</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("image")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                mode === "image"
                  ? "bg-[#231D1A] text-white"
                  : "bg-white text-[#5C5049] border border-[#DDD3C9] hover:border-[#93452B]"
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Visual Search</span>
            </button>
          </div>

          <button
            onClick={onClose}
            aria-label="Close search"
            className="text-[#6E625B] hover:text-[#231D1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Area */}
        <div className="p-6 border-b border-[#EDE6DF]">
          {mode === "text" && (
            <div className="relative">
              <Search className="w-4 h-4 text-[#8B7E74] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                placeholder="Search dresses, wool coats, leather bags, partner stores..."
                autoFocus
                className="w-full border border-[#D8CEC4] bg-white pl-10 pr-4 py-3 text-sm text-[#231D1A] placeholder:text-[#9A8E85] focus:border-[#93452B] focus:outline-none"
              />
            </div>
          )}

          {mode === "ai" && (
            <div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAiSearch(aiQuery);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Sparkles className="w-4 h-4 text-[#93452B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    placeholder="Ask our stylist: e.g. 'I want a cloth for winter' or 'dinner outfit under $220'"
                    autoFocus
                    className="w-full border border-[#D8CEC4] bg-white pl-10 pr-4 py-3 text-sm text-[#231D1A] placeholder:text-[#9A8E85] focus:border-[#93452B] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="bg-[#93452B] px-5 py-3 text-xs uppercase tracking-[0.16em] text-white hover:bg-[#7A3721] transition-colors disabled:opacity-60"
                >
                  {aiLoading ? "Styling..." : "Ask AI"}
                </button>
              </form>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#8B7E74]">
                  Try:
                </span>
                {AI_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => runAiSearch(example)}
                    className="border border-[#E2D8CE] bg-[#F4EFEA] px-2.5 py-1 text-xs text-[#5C5049] hover:border-[#93452B] hover:text-[#93452B] transition-colors"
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
                className="flex flex-1 w-full items-center justify-center gap-3 border border-dashed border-[#C7B9AC] bg-white px-6 py-5 text-sm text-[#5C5049] hover:border-[#93452B] hover:text-[#93452B] transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Upload an outfit or garment photo to find visual matches</span>
              </button>

              {imagePreview && (
                <div className="flex items-center gap-3 border border-[#E7DFD7] bg-white p-2">
                  <img
                    src={imagePreview}
                    alt="Uploaded query"
                    className="h-14 w-12 object-cover"
                  />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#6E625B] mb-1">
                      Detected Palette
                    </p>
                    <div className="flex gap-1.5">
                      {imageColors.map((hex, i) => (
                        <span
                          key={`${hex}-${i}`}
                          className="h-4 w-4 rounded-full border border-[#D6C9BE]"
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

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-6">
          {mode === "text" && (
            <>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6E625B] mb-4">
                {textQuery.trim()
                  ? `${textResults.length} matching pieces`
                  : "Popular Curations"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {textResults.map((p) => (
                  <div key={p.id} className="group text-left">
                    <Link
                      href={`/product/${p.id}`}
                      onClick={() => onClose()}
                      className="relative aspect-[3/4] bg-[#EFEAE4] overflow-hidden block"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-full w-full object-cover contrast-[1.05] transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <h4 className="mt-2.5 text-sm font-bold text-[#231D1A] truncate">
                      {p.title}
                    </h4>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-semibold text-[#231D1A]">
                        ${p.price.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onTrackAffiliateClick(p)}
                        className="text-xs font-semibold uppercase tracking-wider text-[#93452B] hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>{p.partnerName}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {textResults.length === 0 && (
                <p className="text-sm text-[#6E625B] text-center py-8">
                  No exact matches found. Try switching to AI Stylist for natural language matching.
                </p>
              )}
            </>
          )}

          {mode === "ai" && (
            <div>
              {aiLoading ? (
                <div className="flex items-center justify-center py-12 text-[#93452B] gap-2 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Curating wardrobe recommendations...</span>
                </div>
              ) : aiResult ? (
                <>
                  <div className="mb-5 border-l-2 border-[#93452B] bg-[#F4EFEA] px-4 py-3">
                    <p className="text-sm font-semibold text-[#231D1A]">{aiResult.summary}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {aiResult.products.map((p) => (
                      <div key={p.id} className="group">
                        <Link
                          href={`/product/${p.id}`}
                          onClick={() => onClose()}
                          className="relative aspect-[3/4] bg-[#EFEAE4] overflow-hidden block"
                        >
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-full w-full object-cover contrast-[1.05] transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </Link>
                        <h4 className="mt-2.5 text-sm font-bold text-[#231D1A] truncate">
                          {p.title}
                        </h4>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm font-semibold text-[#231D1A]">
                            ${p.price.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onTrackAffiliateClick(p)}
                            className="text-xs font-semibold uppercase tracking-wider text-[#93452B] hover:underline inline-flex items-center gap-0.5"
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
                <p className="text-sm text-[#6E625B] text-center py-8">
                  Describe what you are dressing for — season, fabric, occasion, or budget — and we will curate matching affiliate pieces.
                </p>
              )}
            </div>
          )}

          {mode === "image" && (
            <div>
              {imageLoading ? (
                <div className="flex items-center justify-center py-12 text-[#93452B] gap-2 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing garment tones & silhouette...</span>
                </div>
              ) : imageMatches.length > 0 ? (
                <>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#6E625B] mb-4">
                    Closest Visual & Tone Matches
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {imageMatches.map(({ product: p, similarity, matchedColor }) => (
                      <div key={p.id} className="group">
                        <Link
                          href={`/product/${p.id}`}
                          onClick={() => onClose()}
                          className="relative aspect-[3/4] bg-[#EFEAE4] overflow-hidden block"
                        >
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-full w-full object-cover contrast-[1.05] transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <span className="absolute left-2 top-2 bg-[#231D1A]/85 px-2 py-0.5 text-[10px] tracking-wider text-white">
                            {similarity}% Match
                          </span>
                        </Link>
                        <h4 className="mt-2.5 text-sm font-bold text-[#231D1A] truncate">
                          {p.title}
                        </h4>
                        <p className="text-sm font-semibold text-[#231D1A] mt-0.5">
                          ${p.price.toFixed(2)} ·{" "}
                          <span className="font-normal text-[#6E625B]">{matchedColor}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#6E625B] text-center py-8">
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

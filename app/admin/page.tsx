"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Plus,
  Trash2,
  MousePointerClick,
  Pencil,
  Check,
  X,
} from "lucide-react";
import type { Product } from "@/lib/types";

const IMAGE_PRESETS = [
  { label: "Satin Slip Dress", url: "/images/prod-satin-slip.jpg" },
  { label: "Leather Bag", url: "/images/prod-leather-bag.jpg" },
  { label: "Pleated Midi", url: "/images/prod-pleated-midi.jpg" },
  { label: "Tailored Blazer", url: "/images/prod-tailored-blazer.jpg" },
  { label: "Strappy Heels", url: "/images/prod-strappy-heels.jpg" },
  { label: "Wool Overcoat", url: "/images/prod-wool-coat.jpg" },
  { label: "Cashmere Knit", url: "/images/prod-cashmere-knit.jpg" },
  { label: "Leather Boots", url: "/images/prod-leather-boots.jpg" },
  { label: "Silk Blouse", url: "/images/prod-silk-blouse.jpg" },
  { label: "Gold Earrings", url: "/images/prod-gold-earrings.jpg" },
];

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // New product form
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [audience, setAudience] = useState<Product["audience"]>("women");
  const [category, setCategory] = useState<Product["category"]>("dresses");
  const [season, setSeason] = useState<Product["season"][number]>("winter");
  const [image, setImage] = useState("/images/prod-wool-coat.jpg");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("winter, warm, tailored");
  const [isNew, setIsNew] = useState(true);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUrl, setEditUrl] = useState("");
  const [editPrice, setEditPrice] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data.products || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !affiliateUrl.trim() || !price) return;
    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          price: Number(price),
          partnerName: partnerName.trim() || "Partner Boutique",
          affiliateUrl: affiliateUrl.trim(),
          audience,
          category,
          season: [season],
          image: image.trim() || "/images/prod-satin-slip.jpg",
          description:
            description.trim() ||
            "Curated seasonal piece available directly through our partner boutique.",
          tags: tagsText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          isNew,
          isBestSeller: false,
        }),
      });
      if (res.ok) {
        setTitle("");
        setPrice("");
        setPartnerName("");
        setAffiliateUrl("");
        setDescription("");
        await fetchProducts();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        affiliateUrl: editUrl.trim(),
        price: Number(editPrice),
      }),
    });
    if (res.ok) {
      setEditingId(null);
      await fetchProducts();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const totalClicks = products.reduce((sum, p) => sum + (p.clicks || 0), 0);

  return (
    <div className="min-h-screen bg-[#FBF9F6] text-[#231D1A]">
      {/* Header */}
      <header className="border-b border-[#E7DFD7] bg-white">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#6E625B] hover:text-[#93452B] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <span className="h-4 w-[1px] bg-[#E7DFD7]" />
            <div>
              <h1 className="font-serif text-2xl tracking-[0.1em] text-[#231D1A]">
                SOLÈNE · AFFILIATE CONSOLE
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs">
            <div className="bg-[#F4EFEA] px-3.5 py-1.5 border border-[#E7DFD7]">
              <span className="text-[#6E625B] mr-1.5">Catalog:</span>
              <strong>{products.length}</strong>
            </div>
            <div className="bg-[#F4EFEA] px-3.5 py-1.5 border border-[#E7DFD7] inline-flex items-center gap-1.5">
              <MousePointerClick className="w-3.5 h-3.5 text-[#93452B]" />
              <span className="text-[#6E625B]">Outbound Clicks:</span>
              <strong>{totalClicks}</strong>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Add New Affiliate Product */}
        <section className="lg:col-span-4">
          <div className="bg-white border border-[#E7DFD7] p-6">
            <h2 className="font-serif text-xl text-[#231D1A] mb-1">
              Add Affiliate Piece
            </h2>
            <p className="text-xs text-[#6E625B] mb-5">
              Publish a partner product with your tracked affiliate URL.
            </p>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Merino Wrap Coat"
                  className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="240"
                    className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                    Partner Store *
                  </label>
                  <input
                    type="text"
                    required
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="Nordstrom"
                    className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                  Affiliate Link (URL) *
                </label>
                <input
                  type="url"
                  required
                  value={affiliateUrl}
                  onChange={(e) => setAffiliateUrl(e.target.value)}
                  placeholder="https://partner.com/item?ref=solene"
                  className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                    Audience
                  </label>
                  <select
                    value={audience}
                    onChange={(e) =>
                      setAudience(e.target.value as Product["audience"])
                    }
                    className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                  >
                    <option value="women">Women</option>
                    <option value="men">Men</option>
                    <option value="kids">Kids</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Product["category"])
                    }
                    className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                  >
                    <option value="dresses">Dresses</option>
                    <option value="tops">Tops &amp; Coats</option>
                    <option value="bottoms">Bottoms</option>
                    <option value="bags">Bags</option>
                    <option value="shoes">Shoes</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                    Season
                  </label>
                  <select
                    value={season}
                    onChange={(e) =>
                      setSeason(e.target.value as Product["season"][number])
                    }
                    className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                  >
                    <option value="winter">Winter</option>
                    <option value="autumn">Autumn</option>
                    <option value="spring">Spring</option>
                    <option value="summer">Summer</option>
                    <option value="all-season">All-Season</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                  Image URL or Studio Preset
                </label>
                <select
                  value={IMAGE_PRESETS.some((p) => p.url === image) ? image : ""}
                  onChange={(e) => {
                    if (e.target.value) setImage(e.target.value);
                  }}
                  className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs mb-2 focus:border-[#93452B] focus:outline-none"
                >
                  <option value="">Custom Image URL</option>
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/images/prod-wool-coat.jpg or https://..."
                  className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                  Search &amp; AI Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="winter, wool, coat, warm"
                  className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#6E625B] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Fabric, silhouette, and styling notes..."
                  className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3 py-2 text-xs focus:border-[#93452B] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4E443E] pt-1">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="accent-[#93452B]"
                />
                <span>Mark with &quot;NEW&quot; badge</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#93452B] py-2.5 text-xs uppercase tracking-[0.16em] text-white hover:bg-[#7A3721] transition-colors disabled:opacity-60"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{saving ? "Publishing..." : "Publish to Storefront"}</span>
              </button>
            </form>
          </div>
        </section>

        {/* Active Catalog Table */}
        <section className="lg:col-span-8">
          <div className="bg-white border border-[#E7DFD7]">
            <div className="border-b border-[#E7DFD7] px-6 py-4 flex items-center justify-between">
              <h2 className="font-serif text-xl text-[#231D1A]">
                Curated Affiliate Catalog
              </h2>
              <span className="text-xs text-[#6E625B]">
                Changes sync immediately with the storefront
              </span>
            </div>

            {loading ? (
              <p className="p-8 text-sm text-[#6E625B]">Loading catalog...</p>
            ) : (
              <div className="divide-y divide-[#EDE6DF]">
                {products.map((product) => {
                  const isEditing = editingId === product.id;
                  return (
                    <div
                      key={product.id}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={product.image}
                          alt={product.title}
                          className="h-16 w-12 object-cover bg-[#EFEAE4] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-medium text-[#231D1A] truncate">
                              {product.title}
                            </h3>
                            <span className="text-[10px] uppercase tracking-wider bg-[#F4EFEA] px-2 py-0.5 text-[#93452B]">
                              {product.partnerName}
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <input
                                type="number"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-20 border border-[#D8CEC4] px-2 py-1 text-xs"
                              />
                              <input
                                type="url"
                                value={editUrl}
                                onChange={(e) => setEditUrl(e.target.value)}
                                className="w-64 border border-[#D8CEC4] px-2 py-1 text-xs"
                              />
                              <button
                                onClick={() => handleSaveEdit(product.id)}
                                className="p-1 text-emerald-700 hover:bg-emerald-50"
                                title="Save"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="p-1 text-[#6E625B]"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <p className="text-xs text-[#6E625B] mt-0.5">
                                ${product.price.toFixed(2)} · {product.category} ·{" "}
                                {product.season.join(", ")}
                              </p>
                              <a
                                href={product.affiliateUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#93452B] hover:underline max-w-md truncate"
                              >
                                <span className="truncate">{product.affiliateUrl}</span>
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                              </a>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right mr-2">
                          <span className="block text-xs font-medium text-[#231D1A]">
                            {product.clicks || 0}
                          </span>
                          <span className="block text-[10px] uppercase tracking-wider text-[#8B7E74]">
                            Clicks
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(product.id);
                            setEditUrl(product.affiliateUrl);
                            setEditPrice(String(product.price));
                          }}
                          title="Edit price & affiliate URL"
                          className="p-2 text-[#6E625B] hover:text-[#231D1A] border border-[#E7DFD7]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          title="Delete product"
                          className="p-2 text-[#6E625B] hover:text-[#93452B] border border-[#E7DFD7]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

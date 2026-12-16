import { NextRequest, NextResponse } from "next/server";
import { readCatalog, writeCatalog } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const audience = searchParams.get("audience");
  const q = searchParams.get("q")?.trim().toLowerCase();

  let products = await readCatalog();

  if (audience && ["women", "men", "kids"].includes(audience)) {
    products = products.filter((p) => (p.audience || "women") === audience);
  }

  if (category && category !== "all") {
    if (category === "new-in") {
      products = products.filter((p) => p.isNew);
    } else if (category === "sale") {
      products = products.filter((p) => p.isSale || (p.originalPrice && p.originalPrice > p.price));
    } else {
      products = products.filter((p) => p.category === category);
    }
  }

  if (q) {
    products = products.filter((p) => {
      const haystack = [
        p.title,
        p.description,
        p.category,
        p.partnerName,
        ...p.tags,
        ...p.season,
        ...p.colors.map((c) => c.name),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.title || !body.affiliateUrl || typeof body.price !== "number") {
      return NextResponse.json(
        { error: "Title, price, and affiliate link are required." },
        { status: 400 }
      );
    }

    const products = await readCatalog();
    const id = `prod-${Date.now()}`;

    const newProduct: Product = {
      id,
      title: String(body.title).trim(),
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : undefined,
      audience: body.audience || "women",
      category: body.category || "dresses",
      image: body.image?.trim() || "/images/prod-satin-slip.jpg",
      affiliateUrl: String(body.affiliateUrl).trim(),
      partnerName: String(body.partnerName || "Partner Boutique").trim(),
      description: String(
        body.description || "Curated wardrobe piece available through our partner boutique."
      ).trim(),
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ name: "Warm Sand", hex: "#D5C3B0" }],
      sizes:
        Array.isArray(body.sizes) && body.sizes.length > 0
          ? body.sizes
          : ["XS", "S", "M", "L"],
      season:
        Array.isArray(body.season) && body.season.length > 0
          ? body.season
          : ["all-season"],
      tags: Array.isArray(body.tags) ? body.tags : [],
      isNew: Boolean(body.isNew),
      isSale: Boolean(body.isSale),
      isBestSeller: Boolean(body.isBestSeller),
      clicks: 0,
      createdAt: new Date().toISOString(),
    };

    const updated = [newProduct, ...products];
    await writeCatalog(updated);

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

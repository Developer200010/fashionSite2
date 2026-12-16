import { NextRequest, NextResponse } from "next/server";
import { readCatalog } from "@/lib/catalog";
import type { AISearchResult, Product } from "@/lib/types";

const SEASON_SYNONYMS: Record<string, string[]> = {
  winter: ["winter", "cold", "snow", "chilly", "freezing", "cozy", "warm", "wool", "cashmere", "coat", "sweater", "knit", "boots", "turtleneck", "layering"],
  autumn: ["autumn", "fall", "layered", "crisp", "trench", "blazer", "boots", "pleated", "terracotta"],
  summer: ["summer", "hot", "warm weather", "beach", "vacation", "sunny", "slip", "sandals", "heels", "lightweight"],
  spring: ["spring", "floral", "breezy", "pastel", "midi", "silk", "blouse"],
};

const OCCASION_SYNONYMS: Record<string, string[]> = {
  evening: ["evening", "dinner", "date", "party", "cocktail", "wedding", "night", "formal", "gala", "elegant"],
  work: ["work", "office", "meeting", "business", "corporate", "interview", "blazer", "tailored", "tote"],
  casual: ["casual", "everyday", "weekend", "relaxed", "brunch", "cozy"],
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  dresses: ["dress", "dresses", "gown", "midi", "slip"],
  tops: ["top", "tops", "blouse", "shirt", "sweater", "knit", "turtleneck", "coat", "jacket", "blazer", "outerwear", "cloth", "clothes"],
  bags: ["bag", "bags", "tote", "handbag", "purse", "clutch"],
  shoes: ["shoe", "shoes", "heel", "heels", "sandal", "sandals", "boot", "boots", "footwear"],
  accessories: ["accessory", "accessories", "jewelry", "earring", "earrings", "gold", "hoops"],
};

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();
    const rawQuery = String(query || "").trim();

    if (!rawQuery) {
      return NextResponse.json({ error: "Please enter a style prompt." }, { status: 400 });
    }

    const q = rawQuery.toLowerCase();
    const products = await readCatalog();

    // Detect price ceiling e.g. "under $250", "below 200"
    const priceMatch = q.match(/(?:under|below|less than|max|<)\s*\$?\s*(\d+)/i);
    const maxPrice = priceMatch ? Number(priceMatch[1]) : undefined;

    // Detect season
    let detectedSeason: string | undefined;
    for (const [season, terms] of Object.entries(SEASON_SYNONYMS)) {
      if (terms.some((t) => q.includes(t))) {
        detectedSeason = season;
        break;
      }
    }

    // Detect occasion
    let detectedOccasion: string | undefined;
    for (const [occasion, terms] of Object.entries(OCCASION_SYNONYMS)) {
      if (terms.some((t) => q.includes(t))) {
        detectedOccasion = occasion;
        break;
      }
    }

    // Detect category (note: "cloth" or "clothes" should not lock to tops only)
    let detectedCategory: string | undefined;
    const isGenericClothQuery = /\b(cloth|clothes|clothing|outfit|wear|piece|pieces)\b/.test(q);
    if (!isGenericClothQuery) {
      for (const [cat, terms] of Object.entries(CATEGORY_KEYWORDS)) {
        if (terms.some((t) => new RegExp(`\\b${t}\\b`, "i").test(q))) {
          detectedCategory = cat;
          break;
        }
      }
    }

    const tokens = q
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !["want", "for", "the", "and", "with", "that", "this", "some", "cloth", "clothes", "something"].includes(w));

    const scored: { product: Product; score: number }[] = products.map((product) => {
      let score = 0;

      if (maxPrice !== undefined && product.price > maxPrice) {
        score -= 40;
      } else if (maxPrice !== undefined && product.price <= maxPrice) {
        score += 10;
      }

      if (detectedSeason) {
        if (product.season.includes(detectedSeason as Product["season"][number])) {
          score += 30;
        }
        const seasonTerms = SEASON_SYNONYMS[detectedSeason] || [];
        const tagMatches = product.tags.filter((t) => seasonTerms.includes(t.toLowerCase())).length;
        score += tagMatches * 8;
      }

      if (detectedOccasion) {
        const occTerms = OCCASION_SYNONYMS[detectedOccasion] || [];
        const text = `${product.title} ${product.description} ${product.tags.join(" ")}`.toLowerCase();
        const occHits = occTerms.filter((t) => text.includes(t)).length;
        score += occHits * 12;
      }

      if (detectedCategory && product.category === detectedCategory) {
        score += 25;
      }

      const fullText = [
        product.title,
        product.description,
        product.category,
        product.partnerName,
        ...product.tags,
        ...product.season,
        ...product.colors.map((c) => c.name),
      ]
        .join(" ")
        .toLowerCase();

      for (const token of tokens) {
        if (fullText.includes(token)) {
          score += 14;
        }
      }

      return { product, score };
    });

    let matched = scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product);

    if (matched.length === 0) {
      matched = products.filter((p) => p.isBestSeller).slice(0, 4);
    }

    const parts: string[] = [];
    if (detectedSeason) parts.push(`${detectedSeason} styling`);
    if (detectedOccasion) parts.push(`${detectedOccasion} occasions`);
    if (detectedCategory) parts.push(`${detectedCategory}`);
    if (maxPrice) parts.push(`under $${maxPrice}`);

    const summary =
      parts.length > 0
        ? `Curated ${matched.length} partner pieces tailored for ${parts.join(", ")}.`
        : `Found ${matched.length} curated pieces matching "${rawQuery}".`;

    const response: AISearchResult = {
      summary,
      detectedIntent: {
        season: detectedSeason,
        occasion: detectedOccasion,
        category: detectedCategory,
        maxPrice,
        keywords: tokens,
      },
      products: matched.slice(0, 8),
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json({ error: "Unable to process AI search." }, { status: 400 });
  }
}

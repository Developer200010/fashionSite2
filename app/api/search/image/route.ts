import { NextRequest, NextResponse } from "next/server";
import { readCatalog } from "@/lib/catalog";
import type { ImageSearchMatch } from "@/lib/types";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [200, 180, 160];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const dominantColors: string[] = Array.isArray(body.colors) ? body.colors : ["#D5C3B0"];
    const fileName: string = String(body.fileName || "").toLowerCase();

    const products = await readCatalog();
    const queryRgbs = dominantColors.map(hexToRgb);

    const matches: ImageSearchMatch[] = products.map((product) => {
      let bestDist = Infinity;
      let matchedColor = product.colors[0]?.name || "Neutral";

      for (const swatch of product.colors) {
        const swatchRgb = hexToRgb(swatch.hex);
        for (const qRgb of queryRgbs) {
          const d = colorDistance(swatchRgb, qRgb);
          if (d < bestDist) {
            bestDist = d;
            matchedColor = swatch.name;
          }
        }
      }

      // Max possible RGB distance is ~441.67
      let similarity = Math.max(52, Math.round((1 - bestDist / 442) * 100));

      // Subtle boost if filename carries garment hints (e.g. "coat.jpg", "dress.png", "bag.webp")
      const hintTokens = fileName.replace(/\.[^.]+$/, "").split(/[-_\s]+/);
      const haystack = `${product.title} ${product.category} ${product.tags.join(" ")}`.toLowerCase();
      for (const token of hintTokens) {
        if (token.length > 2 && haystack.includes(token)) {
          similarity = Math.min(98, similarity + 12);
        }
      }

      return {
        product,
        similarity,
        matchedColor,
      };
    });

    matches.sort((a, b) => b.similarity - a.similarity);

    return NextResponse.json({
      matches: matches.slice(0, 6),
      extractedColors: dominantColors,
    });
  } catch {
    return NextResponse.json({ error: "Unable to analyze uploaded image." }, { status: 400 });
  }
}

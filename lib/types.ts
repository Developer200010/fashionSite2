export type AudienceSlug = "women" | "men" | "kids";

export type CategorySlug =
  | "all"
  | "dresses"
  | "tops"
  | "bottoms"
  | "bags"
  | "shoes"
  | "accessories"
  | "new-in"
  | "sale";

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  audience: AudienceSlug;
  category: Exclude<CategorySlug, "all" | "new-in" | "sale">;
  image: string;
  affiliateUrl: string;
  partnerName: string;
  description: string;
  colors: ColorSwatch[];
  sizes: string[];
  season: ("winter" | "autumn" | "spring" | "summer" | "all-season")[];
  tags: string[];
  isNew?: boolean;
  isSale?: boolean;
  isBestSeller?: boolean;
  clicks: number;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
}

export interface AISearchResult {
  summary: string;
  detectedIntent: {
    season?: string;
    occasion?: string;
    category?: string;
    maxPrice?: number;
    keywords: string[];
  };
  products: Product[];
}

export interface ImageSearchMatch {
  product: Product;
  similarity: number;
  matchedColor: string;
}

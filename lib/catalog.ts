import { promises as fs } from "fs";
import path from "path";
import type { Product } from "./types";

const DATA_PATH = path.join(process.cwd(), "data", "products.json");

export async function readCatalog(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeCatalog(products: Product[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(products, null, 2), "utf-8");
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const products = await readCatalog();
  return products.find((p) => p.id === id);
}

export async function incrementProductClicks(id: string): Promise<Product | null> {
  const products = await readCatalog();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = {
    ...products[idx],
    clicks: (products[idx].clicks || 0) + 1,
  };
  await writeCatalog(products);
  return products[idx];
}

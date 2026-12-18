export const WISHLIST_STORAGE_KEY = "solene_wishlist";
export const WISHLIST_UPDATED_EVENT = "solene-wishlist-updated";
export const WISHLIST_OPEN_EVENT = "solene-open-wishlist";

export function readWishlistIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function writeWishlistIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event(WISHLIST_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function toggleWishlistId(id: string): string[] {
  const current = readWishlistIds();
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeWishlistIds(next);
  return next;
}

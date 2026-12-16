import { notFound } from "next/navigation";
import { readCatalog } from "@/lib/catalog";
import { CategoryCatalog } from "@/components/CategoryCatalog";
import type { CategorySlug } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_SLUGS: Exclude<CategorySlug, "all">[] = [
  "dresses",
  "tops",
  "bottoms",
  "bags",
  "shoes",
  "accessories",
  "new-in",
  "sale",
];

export default async function CategoryPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  if (!VALID_SLUGS.includes(slug as Exclude<CategorySlug, "all">)) {
    notFound();
  }

  const products = await readCatalog();
  return (
    <CategoryCatalog
      slug={slug as Exclude<CategorySlug, "all">}
      initialProducts={products}
    />
  );
}

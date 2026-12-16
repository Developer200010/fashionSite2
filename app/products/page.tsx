import { readCatalog } from "@/lib/catalog";
import { CategoryCatalog } from "@/components/CategoryCatalog";

export const dynamic = "force-dynamic";

export default async function AllProductsPage() {
  const products = await readCatalog();
  return <CategoryCatalog slug="all" initialProducts={products} />;
}

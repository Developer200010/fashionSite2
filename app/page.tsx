import { readCatalog } from "@/lib/catalog";
import { Storefront } from "@/components/Storefront";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await readCatalog();
  return <Storefront initialProducts={products} />;
}

import { notFound } from "next/navigation";
import { readCatalog } from "@/lib/catalog";
import { ProductDetailView } from "@/components/ProductDetailView";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const products = await readCatalog();
  const product = products.find((p) => p.id === id);

  if (!product) {
    notFound();
  }

  const similarProducts = products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aScore =
        (a.category === product.category ? 2 : 0) +
        (a.audience === product.audience ? 1 : 0);
      const bScore =
        (b.category === product.category ? 2 : 0) +
        (b.audience === product.audience ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 4);

  return (
    <ProductDetailView
      product={product}
      similarProducts={similarProducts}
      allProducts={products}
    />
  );
}

import { notFound } from "next/navigation";
import { readCatalog } from "@/lib/catalog";
import { AudienceCatalog } from "@/components/AudienceCatalog";
import type { AudienceSlug } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AudiencePage(props: {
  params: Promise<{ audience: string }>;
}) {
  const { audience } = await props.params;
  if (audience !== "women" && audience !== "men" && audience !== "kids") {
    notFound();
  }

  const products = await readCatalog();
  return (
    <AudienceCatalog
      audience={audience as AudienceSlug}
      initialProducts={products}
    />
  );
}

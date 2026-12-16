import { NextRequest, NextResponse } from "next/server";
import { incrementProductClicks, readCatalog, writeCatalog } from "@/lib/catalog";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const body = await request.json();
    const products = await readCatalog();
    const index = products.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const current = products[index];
    products[index] = {
      ...current,
      ...body,
      id: current.id,
      price: body.price !== undefined ? Number(body.price) : current.price,
      originalPrice:
        body.originalPrice !== undefined
          ? body.originalPrice
            ? Number(body.originalPrice)
            : undefined
          : current.originalPrice,
    };

    await writeCatalog(products);
    return NextResponse.json({ product: products[index] });
  } catch {
    return NextResponse.json({ error: "Failed to update product." }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const products = await readCatalog();
  const filtered = products.filter((p) => p.id !== id);

  if (filtered.length === products.length) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  await writeCatalog(filtered);
  return NextResponse.json({ deleted: true, id });
}

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const updated = await incrementProductClicks(id);
  if (!updated) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product: updated });
}

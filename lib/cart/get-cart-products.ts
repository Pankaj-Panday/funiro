"use server";

import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { productVariants } from "@/db/schema";
import { getCartItemId, variantIdSchema } from "@/lib/cart/cart-item-id";
import type { CartProductDetails } from "@/types/cart/cart.types";

export type GetCartProductsResult = { ok: true; products: CartProductDetails[] } | { ok: false };

const variantIdsSchema = z.array(variantIdSchema).max(100);

// Today's details for the variants in a cart, for guests and logged-in users alike. A variant
// that no longer exists is simply missing from the reply.
export async function getCartProducts(variantIds: number[]): Promise<GetCartProductsResult> {
  const parsed = variantIdsSchema.safeParse(variantIds);
  if (!parsed.success) return { ok: false };

  // inArray with an empty list is invalid SQL, so there is nothing to look up.
  if (parsed.data.length === 0) return { ok: true, products: [] };

  try {
    const variants = await db.query.productVariants.findMany({
      where: inArray(productVariants.id, parsed.data),
      columns: {
        id: true,
        color: true,
        colorHex: true,
        size: true,
        price: true,
        stock: true,
      },
      with: {
        product: {
          columns: { id: true, slug: true, name: true },
          with: {
            category: { columns: { name: true } },
            // The main photo of each colour.
            images: { columns: { color: true, url: true }, where: (t) => eq(t.position, 0) },
          },
        },
      },
    });

    const products = variants.map(({ product, ...variant }) => ({
      id: getCartItemId(product.id, variant.id),
      productId: product.id,
      variantId: variant.id,
      slug: product.slug,
      name: product.name,
      category: product.category.name,
      image: product.images.find((image) => image.color === variant.color)?.url ?? null,
      price: variant.price,
      color: variant.color,
      colorHex: variant.colorHex,
      size: variant.size,
      stock: variant.stock,
    }));

    return { ok: true, products };
  } catch (error) {
    console.error("cart products failed", error);
    return { ok: false };
  }
}

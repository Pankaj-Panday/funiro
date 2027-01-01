"use server";

import { z } from "zod";

import { idSchema } from "@/lib/id-schema";
import { getProductCardsByIds } from "@/lib/product/get-product-cards";
import type { ProductCardData } from "@/types/product/catalog.types";

export type GetWishlistProductsResult = { ok: true; products: ProductCardData[] } | { ok: false };

const productIdsSchema = z.array(idSchema).max(200);

// The cards of the saved products, for guests and logged-in users alike. A product that no longer
// exists is simply missing from the reply.
export async function getWishlistProducts(
  productIds: number[],
): Promise<GetWishlistProductsResult> {
  const parsed = productIdsSchema.safeParse(productIds);
  if (!parsed.success) return { ok: false };

  try {
    return { ok: true, products: await getProductCardsByIds(parsed.data) };
  } catch (error) {
    console.error("wishlist products failed", error);
    return { ok: false };
  }
}

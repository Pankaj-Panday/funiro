"use server";

import { inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { productVariants } from "@/db/schema";
import { variantIdSchema } from "@/lib/cart/cart-item-id";
import { cartVariantFields, toCartProductDetails } from "@/lib/cart/cart-product-details";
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
      ...cartVariantFields,
    });

    return { ok: true, products: variants.map(toCartProductDetails) };
  } catch (error) {
    console.error("cart products failed", error);
    return { ok: false };
  }
}

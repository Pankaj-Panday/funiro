"use server";

import { and, asc, eq, type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { cartItems, productVariants } from "@/db/schema";
import { getSession } from "@/lib/auth/get-session";
import { isDemoEmail } from "@/lib/auth/is-demo-email";
import { variantIdSchema } from "@/lib/cart/cart-item-id";
import { cartVariantFields, toCartProductDetails } from "@/lib/cart/cart-product-details";
import { fitQuantity } from "@/lib/cart/refresh-cart-items";
import type { AccountCartItem } from "@/types/cart/cart.types";

export type GetAccountCartResult = { ok: true; items: AccountCartItem[] } | { ok: false };
export type ChangeAccountCartResult = { ok: boolean };

const setItemSchema = z.object({
  variantId: variantIdSchema,
  quantity: z.number().int().min(0).max(999),
});
const addItemSchema = z.object({
  variantId: variantIdSchema,
  amount: z.number().int().min(1).max(999),
});

// Many visitors share the demo accounts, so those have no cart here.
async function getCartUserId() {
  const session = await getSession();
  if (!session || isDemoEmail(session.user.email)) return null;

  return session.user.id;
}

// The quantities are as saved, which can be more than the stock by now.
export async function getAccountCart(): Promise<GetAccountCartResult> {
  try {
    const userId = await getCartUserId();
    if (!userId) return { ok: false };

    const rows = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, userId),
      columns: { quantity: true },
      with: { variant: cartVariantFields },
      orderBy: [asc(cartItems.createdAt), asc(cartItems.variantId)],
    });

    const items = rows.map(({ variant, quantity }) => ({
      ...toCartProductDetails(variant),
      quantity,
    }));
    return { ok: true, items };
  } catch (error) {
    console.error("account cart failed", error);
    return { ok: false };
  }
}

// The steps both changes below share: who is asking, and what to answer when it fails.
async function changeCart(
  change: (userId: string) => Promise<boolean>,
): Promise<ChangeAccountCartResult> {
  try {
    const userId = await getCartUserId();
    if (!userId) return { ok: false };

    return { ok: await change(userId) };
  } catch (error) {
    console.error("account cart change failed", error);
    return { ok: false };
  }
}

async function findStock(variantId: number) {
  const variant = await db.query.productVariants.findFirst({
    where: eq(productVariants.id, variantId),
    columns: { stock: true },
  });
  return variant?.stock;
}

// A variant that isn't in the cart yet gets `quantity`, one that is gets `quantityInCart`.
async function saveCartItem(
  userId: string,
  variantId: number,
  quantity: number,
  quantityInCart: number | SQL,
) {
  await db
    .insert(cartItems)
    .values({ userId, variantId, quantity })
    .onConflictDoUpdate({
      target: [cartItems.userId, cartItems.variantId],
      set: { quantity: quantityInCart },
    });
}

// Sets the quantity rather than adding to it, so sending the same change twice is harmless.
// 0 removes the item.
export async function setAccountCartItem(
  variantId: number,
  quantity: number,
): Promise<ChangeAccountCartResult> {
  const parsed = setItemSchema.safeParse({ variantId, quantity });
  if (!parsed.success) return { ok: false };
  const change = parsed.data;

  return changeCart(async (userId) => {
    if (change.quantity === 0) {
      await db
        .delete(cartItems)
        .where(and(eq(cartItems.userId, userId), eq(cartItems.variantId, change.variantId)));
      return true;
    }

    const stock = await findStock(change.variantId);
    if (stock === undefined) return false;

    const fitted = fitQuantity(change.quantity, stock);
    await saveCartItem(userId, change.variantId, fitted, fitted);
    return true;
  });
}

// Adds to what the account has, which the browser may not know yet. Sending it twice adds twice.
export async function addAccountCartItem(
  variantId: number,
  amount: number,
): Promise<ChangeAccountCartResult> {
  const parsed = addItemSchema.safeParse({ variantId, amount });
  if (!parsed.success) return { ok: false };
  const change = parsed.data;

  return changeCart(async (userId) => {
    const stock = await findStock(change.variantId);
    if (stock === undefined) return false;

    // Added up by the database, so two devices adding at once both count.
    const total =
      stock === 0
        ? sql`${cartItems.quantity}`
        : sql`least(${cartItems.quantity} + ${change.amount}, ${stock})`;
    await saveCartItem(userId, change.variantId, fitQuantity(change.amount, stock), total);
    return true;
  });
}

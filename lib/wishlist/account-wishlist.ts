"use server";

import { and, asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { products, wishlistItems } from "@/db/schema";
import { getAccountUserId } from "@/lib/auth/get-account-user-id";
import { idSchema } from "@/lib/id-schema";

export type GetAccountWishlistResult = { ok: true; ids: number[] } | { ok: false };
export type ChangeAccountWishlistResult = { ok: boolean };

const setItemSchema = z.object({ productId: idSchema, saved: z.boolean() });
// Each id is checked on its own, so a bad one doesn't fail the rest.
const guestIdsSchema = z.array(z.unknown()).max(200);

export async function getAccountWishlist(): Promise<GetAccountWishlistResult> {
  try {
    const userId = await getAccountUserId();
    if (!userId) return { ok: false };

    const rows = await db
      .select({ productId: wishlistItems.productId })
      .from(wishlistItems)
      .where(eq(wishlistItems.userId, userId))
      .orderBy(asc(wishlistItems.createdAt), asc(wishlistItems.productId));
    return { ok: true, ids: rows.map((row) => row.productId) };
  } catch (error) {
    console.error("account wishlist failed", error);
    return { ok: false };
  }
}

// The steps the changes below share: who is asking, and what to answer when it fails.
async function changeWishlist(
  change: (userId: string) => Promise<boolean>,
): Promise<ChangeAccountWishlistResult> {
  try {
    const userId = await getAccountUserId();
    if (!userId) return { ok: false };

    return { ok: await change(userId) };
  } catch (error) {
    console.error("account wishlist change failed", error);
    return { ok: false };
  }
}

// Says what the state should be rather than toggling it, so sending the same change twice is
// harmless.
export async function setAccountWishlistItem(
  productId: number,
  saved: boolean,
): Promise<ChangeAccountWishlistResult> {
  const parsed = setItemSchema.safeParse({ productId, saved });
  if (!parsed.success) return { ok: false };
  const change = parsed.data;

  return changeWishlist(async (userId) => {
    if (!change.saved) {
      await db
        .delete(wishlistItems)
        .where(
          and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, change.productId)),
        );
      return true;
    }

    const knownIds = await findKnownIds([change.productId]);
    if (knownIds.length === 0) return false;

    await saveProducts(userId, knownIds);
    return true;
  });
}

// Adds a guest wishlist to the account at login.
export async function mergeGuestWishlist(
  productIds: number[],
): Promise<ChangeAccountWishlistResult> {
  const parsed = guestIdsSchema.safeParse(productIds);
  if (!parsed.success) return { ok: false };
  const validIds = parsed.data.flatMap((id) => idSchema.safeParse(id).data ?? []);

  return changeWishlist(async (userId) => {
    const knownIds = await findKnownIds(validIds);
    if (knownIds.length > 0) await saveProducts(userId, knownIds);
    return true;
  });
}

// The ids that belong to a product, each once.
async function findKnownIds(productIds: number[]) {
  // inArray with an empty list is invalid SQL.
  if (productIds.length === 0) return [];

  const rows = await db
    .select({ id: products.id })
    .from(products)
    .where(inArray(products.id, productIds));
  return rows.map((row) => row.id);
}

async function saveProducts(userId: string, productIds: number[]) {
  await db
    .insert(wishlistItems)
    .values(productIds.map((productId) => ({ userId, productId })))
    .onConflictDoNothing();
}

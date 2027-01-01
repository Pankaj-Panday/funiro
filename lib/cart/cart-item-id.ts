import { z } from "zod";

// The largest value a Postgres integer column holds.
const MAX_INTEGER = 2_147_483_647;

export const variantIdSchema = z.number().int().positive().max(MAX_INTEGER);

export const getCartItemId = (productId: number, variantId: number) => `${productId}-${variantId}`;

import { idSchema } from "@/lib/id-schema";

export const variantIdSchema = idSchema;

export const getCartItemId = (productId: number, variantId: number) => `${productId}-${variantId}`;

import { z } from "zod";

import { variantIdSchema } from "@/lib/cart/cart-item-id";

const guestCartLineSchema = z.object({
  variantId: variantIdSchema,
  quantity: z.number().int().min(1).max(999),
});

export type GuestCartLine = z.infer<typeof guestCartLineSchema>;

// The guest cart comes from localStorage, where anything can be edited by hand. Invalid lines are
// dropped, and a variant listed twice becomes one line with both quantities.
export function cleanGuestCartLines(lines: unknown[]): GuestCartLine[] {
  const quantities = new Map<number, number>();
  for (const line of lines) {
    const parsed = guestCartLineSchema.safeParse(line);
    if (!parsed.success) continue;

    const { variantId, quantity } = parsed.data;
    quantities.set(variantId, (quantities.get(variantId) ?? 0) + quantity);
  }

  return Array.from(quantities, ([variantId, quantity]) => ({ variantId, quantity }));
}

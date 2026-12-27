"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { products } from "@/db/schema";

import { estimateDelivery, formatDeliveryDate, pincodePattern } from "./delivery-estimate";

const checkSchema = z.object({
  slug: z.string().min(1),
  pincode: z.string().trim().regex(pincodePattern, "Enter a valid 6-digit pincode"),
});

export type DeliveryState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | {
      status: "success";
      pincode: string;
      date: string;
      dispatchDays: number;
      transitDays: number;
    };

// The product's dispatch time is read here, not sent by the browser, so the estimate can't be
// tampered with.
export async function checkDelivery(
  _prevState: DeliveryState,
  formData: FormData,
): Promise<DeliveryState> {
  const parsed = checkSchema.safeParse({
    slug: formData.get("slug"),
    pincode: formData.get("pincode"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Enter a pincode" };
  }

  const { slug, pincode } = parsed.data;
  const [product] = await db
    .select({ dispatchDays: products.dispatchDays })
    .from(products)
    .where(eq(products.slug, slug));
  if (!product) return { status: "error", message: "This product is no longer available" };

  const { date, ...days } = estimateDelivery(pincode, product.dispatchDays, new Date());
  return { status: "success", pincode, date: formatDeliveryDate(date), ...days };
}

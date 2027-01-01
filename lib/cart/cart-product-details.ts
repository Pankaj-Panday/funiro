import { eq } from "drizzle-orm";

import { productImages } from "@/db/schema";
import { getCartItemId } from "@/lib/cart/cart-item-id";
import type { CartProductDetails } from "@/types/cart/cart.types";

// What a cart line needs from a variant, for db.query.
export const cartVariantFields = {
  columns: { id: true, color: true, colorHex: true, size: true, price: true, stock: true },
  with: {
    product: {
      columns: { id: true, slug: true, name: true },
      with: {
        category: { columns: { name: true } },
        // The main photo of each colour.
        images: { columns: { color: true, url: true }, where: eq(productImages.position, 0) },
      },
    },
  },
} as const;

type CartVariantRow = Pick<
  CartProductDetails,
  "color" | "colorHex" | "size" | "price" | "stock"
> & {
  id: number;
  product: {
    id: number;
    slug: string;
    name: string;
    category: { name: string };
    images: { color: string; url: string }[];
  };
};

export function toCartProductDetails({ product, ...variant }: CartVariantRow): CartProductDetails {
  return {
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
  };
}

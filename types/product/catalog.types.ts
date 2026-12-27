import type {
  attributeDefinitions,
  categories,
  productImages,
  productRooms,
  products,
  productVariants,
  rooms,
} from "@/db/schema";
import type { ProductBadge } from "@/lib/product/badges";

export type ProductVariant = typeof productVariants.$inferSelect;
export type ProductImage = typeof productImages.$inferSelect;
export type AttributeDefinition = typeof attributeDefinitions.$inferSelect;

// What the product page gets: one product with everything its sections show.
export type ProductDetail = typeof products.$inferSelect & {
  category: typeof categories.$inferSelect & { attributeDefinitions: AttributeDefinition[] };
  variants: ProductVariant[];
  images: ProductImage[];
  productRooms: (typeof productRooms.$inferSelect & { room: typeof rooms.$inferSelect })[];
};

// Only what a product card shows, not the whole product.
export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  rating: number;
  image: { url: string; alt: string } | null;
  badges: ProductBadge[];
};

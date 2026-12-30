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

// blurDataUrl is a tiny blurred copy, shown until the photo arrives.
type CardPhoto = { url: string; alt: string; blurDataUrl: string | null };

// One colour on a card: its swatch, its photos and what quick add puts in the cart.
export type ProductCardColor = {
  name: string;
  hex: string;
  family: ProductVariant["colorFamily"];
  // Null when the colour has no photos yet.
  image: CardPhoto | null;
  // The second photo, crossfaded in on hover.
  hoverImage: CardPhoto | null;
  // The price of the variant quick add picks (the first one when the colour is sold out).
  price: number;
  compareAtPrice: number | null;
  // The colour's first variant in stock; null when the colour is sold out.
  variantToAdd: Pick<ProductVariant, "id" | "price" | "stock" | "size"> | null;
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
  image: CardPhoto | null;
  // In variant order, so the first is the colour in the main photos.
  colors: ProductCardColor[];
  badges: ProductBadge[];
};

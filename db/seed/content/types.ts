// The shape of the hand-written catalog that the seed script loads into the database.

export const categorySlugs = ["sofa", "bed", "dining", "chair", "storage", "table"] as const;
export type CategorySlug = (typeof categorySlugs)[number];

export const roomSlugs = [
  "living-room",
  "bedroom",
  "dining-room",
  "study",
  "kids-room",
  "outdoor",
  "entryway",
  "kitchen",
] as const;
export type RoomSlug = (typeof roomSlugs)[number];

// Broad colour groups for the colour filter; each variant also has its own exact name and swatch.
export const colorFamilies = [
  "Beige",
  "Brown",
  "Grey",
  "Green",
  "Blue",
  "Yellow",
  "Orange",
  "Pink",
  "Black",
  "White",
] as const;
export type ColorFamily = (typeof colorFamilies)[number];

export type AttributeDefinition =
  | { key: string; label: string; type: "number"; unit?: string; filterable: boolean }
  | { key: string; label: string; type: "boolean"; filterable: boolean }
  | { key: string; label: string; type: "option"; options: readonly string[]; filterable: boolean };

export type AttributeValue = string | number | boolean;

export type SeedVariant = {
  sku: string;
  // Shown to the shopper, e.g. "Oatmeal linen" or "Walnut".
  color: string;
  colorHex: string;
  colorFamily: ColorFamily;
  // Only where the product comes in sizes, e.g. "Queen" and "King".
  size?: string;
  // Selling price in whole rupees.
  price: number;
  // The original price when the variant is on sale; always higher than price.
  compareAtPrice?: number;
  stock: number;
};

export type SeedProduct = {
  slug: string;
  name: string;
  category: CategorySlug;
  // The first room is the main one; it matches the room in the product's last photo.
  rooms: RoomSlug[];
  shortDescription: string;
  description: string[];
  dimensions: { widthCm: number; depthCm: number; heightCm: number; seatHeightCm?: number };
  weightKg: number;
  materials: string[];
  care: string[];
  assembly: string;
  warrantyMonths: number;
  // Working days until the piece leaves the warehouse (ready stock); transit time is extra.
  dispatchDays: number;
  // Keys and values follow the category's definitions in attributes.ts.
  attributes: Record<string, AttributeValue>;
  // The first variant is the one in the photos.
  variants: SeedVariant[];
  // How long ago the product was added, so "New" and "newest" sorting have real data.
  createdDaysAgo: number;
  featured?: boolean;
};

export type SeedReview = {
  productSlug: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  author: string;
  city: string;
  daysAgo: number;
};

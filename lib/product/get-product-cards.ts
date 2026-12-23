import { asc, eq, inArray, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema";
import type { ProductCardData } from "@/types/product/catalog.types";

// One product as the card query returns it: the first variant and each colour's first photo.
type ProductFromDb = {
  id: number;
  slug: string;
  name: string;
  ratingAverage: number;
  category: { name: string };
  variants: { color: string; price: number; compareAtPrice: number | null }[];
  images: { color: string; url: string; alt: string }[];
};

export async function getFeaturedProducts(): Promise<ProductCardData[]> {
  return getProductCards(eq(products.featured, true));
}

// Every product's card. The wishlist uses it: the saved ids live in the browser, so the server
// can't know which cards to send and sends all of them (50 is small).
export async function getAllProductCards(): Promise<ProductCardData[]> {
  return getProductCards(undefined);
}

// The cards for these slugs, in no particular order. A slug with no product is simply missing.
export async function getProductCardsBySlugs(slugs: string[]): Promise<ProductCardData[]> {
  // inArray with an empty list is invalid SQL, so there is nothing to look up.
  if (slugs.length === 0) return [];

  return getProductCards(inArray(products.slug, slugs));
}

// The cards for these ids, in the same order as `ids` (the shop has already sorted them).
export async function getProductCardsByIds(ids: number[]): Promise<ProductCardData[]> {
  if (ids.length === 0) return [];

  const cards = await getProductCards(inArray(products.id, ids));

  // The database returns them by id, so put them back in the requested order.
  const cardsById = new Map(cards.map((card) => [card.id, card]));
  const orderedCards: ProductCardData[] = [];
  for (const id of ids) {
    const card = cardsById.get(id);
    if (card) orderedCards.push(card);
  }

  return orderedCards;
}

async function getProductCards(where: SQL | undefined): Promise<ProductCardData[]> {
  const matchingProducts: ProductFromDb[] = await db.query.products.findMany({
    where,
    orderBy: asc(products.id),
    columns: { id: true, slug: true, name: true, ratingAverage: true },
    with: {
      category: { columns: { name: true } },
      variants: {
        columns: { color: true, price: true, compareAtPrice: true },
        orderBy: (t) => [asc(t.position)],
        limit: 1,
      },
      images: {
        columns: { color: true, url: true, alt: true },
        where: (t) => eq(t.position, 0),
      },
    },
  });

  // A card needs a price, so a product without variants is left out.
  const productsWithVariant = matchingProducts.filter((product) => product.variants.length > 0);

  return productsWithVariant.map(toProductCard);
}

function toProductCard(product: ProductFromDb): ProductCardData {
  const firstVariant = product.variants[0];
  const firstPhoto = product.images.find((image) => image.color === firstVariant.color);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category.name,
    price: firstVariant.price,
    compareAtPrice: firstVariant.compareAtPrice,
    rating: product.ratingAverage,
    image: firstPhoto ? { url: firstPhoto.url, alt: firstPhoto.alt } : null,
  };
}

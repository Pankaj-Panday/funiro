import { and, asc, eq, gt, inArray, ne, or, type SQL, sql } from "drizzle-orm";

import { db } from "@/db";
import { productRooms, products, productVariants } from "@/db/schema";
import { getProductBadges } from "@/lib/product/badges";
import type { ProductCardData, ProductDetail } from "@/types/product/catalog.types";

// One product as the card query returns it: its variants in order (the first sets the price) and
// each colour's first photo.
type ProductFromDb = {
  id: number;
  slug: string;
  name: string;
  ratingAverage: number;
  createdAt: Date;
  category: { name: string };
  variants: { color: string; price: number; compareAtPrice: number | null; stock: number }[];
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

const ROOM_PRODUCT_COUNT = 4;

// "Shop the room": other products from this product's room, other categories first (a sofa
// suggests a coffee table before another sofa). Rooms with few products are topped up from the
// same category.
export async function getRoomProducts(product: ProductDetail): Promise<ProductCardData[]> {
  const roomIds = product.productRooms.map((productRoom) => productRoom.roomId);

  const sharesRoom = inArray(
    products.id,
    db
      .select({ id: productRooms.productId })
      .from(productRooms)
      .where(inArray(productRooms.roomId, roomIds)),
  );
  const sameCategory = eq(products.categoryId, product.categoryId);
  // A suggestion nobody can buy is a dead end, so a product needs a variant in stock.
  const inStock = inArray(
    products.id,
    db
      .select({ id: productVariants.productId })
      .from(productVariants)
      .where(gt(productVariants.stock, 0)),
  );

  // 0: same room, other category. 1: same room, same category. 2: same category only.
  const rank = sql`case
    when ${sharesRoom} and not ${sameCategory} then 0
    when ${sharesRoom} then 1
    else 2
  end`;

  // Within a rank, take one product from each category before a second from any, so the four
  // cards aren't all chairs.
  const turnInCategory = sql`row_number() over (partition by ${products.categoryId} order by ${products.id})`;

  const rows = await db
    .select({ id: products.id })
    .from(products)
    .where(and(ne(products.id, product.id), inStock, or(sharesRoom, sameCategory)))
    .orderBy(rank, turnInCategory, asc(products.id))
    .limit(ROOM_PRODUCT_COUNT);

  return getProductCardsByIds(rows.map((row) => row.id));
}

async function getProductCards(where: SQL | undefined): Promise<ProductCardData[]> {
  const matchingProducts: ProductFromDb[] = await db.query.products.findMany({
    where,
    orderBy: asc(products.id),
    columns: { id: true, slug: true, name: true, ratingAverage: true, createdAt: true },
    with: {
      category: { columns: { name: true } },
      variants: {
        columns: { color: true, price: true, compareAtPrice: true, stock: true },
        orderBy: (t) => [asc(t.position)],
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
  // "N left" counts every colour and size: one low variant doesn't mean the product is running out.
  let totalStock = 0;
  for (const variant of product.variants) totalStock += variant.stock;

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category.name,
    price: firstVariant.price,
    compareAtPrice: firstVariant.compareAtPrice,
    rating: product.ratingAverage,
    image: firstPhoto ? { url: firstPhoto.url, alt: firstPhoto.alt } : null,
    // Worked out here on the server, so the date is the same wherever the card is rendered.
    badges: getProductBadges({ stock: totalStock, createdAt: product.createdAt }, new Date()),
  };
}

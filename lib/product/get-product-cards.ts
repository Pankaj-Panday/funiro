import { and, asc, eq, gt, inArray, lte, ne, or, type SQL, sql } from "drizzle-orm";

import { db } from "@/db";
import { productRooms, products, productVariants } from "@/db/schema";
import { getProductBadges } from "@/lib/product/badges";
import type {
  ProductCardColor,
  ProductCardData,
  ProductDetail,
  ProductVariant,
} from "@/types/product/catalog.types";

// One product as the card query returns it: its variants in order (the first sets the price) and
// each colour's first two photos.
type ProductFromDb = {
  id: number;
  slug: string;
  name: string;
  ratingAverage: number;
  createdAt: Date;
  category: { name: string };
  variants: Pick<
    ProductVariant,
    "id" | "color" | "colorHex" | "colorFamily" | "size" | "price" | "compareAtPrice" | "stock"
  >[];
  images: {
    color: string;
    position: number;
    url: string;
    alt: string;
    blurDataUrl: string | null;
  }[];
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
        columns: {
          id: true,
          color: true,
          colorHex: true,
          colorFamily: true,
          size: true,
          price: true,
          compareAtPrice: true,
          stock: true,
        },
        orderBy: (t) => [asc(t.position)],
      },
      // The first photo of each colour, and the second for the hover crossfade.
      images: {
        columns: { color: true, position: true, url: true, alt: true, blurDataUrl: true },
        where: (t) => lte(t.position, 1),
      },
    },
  });

  // A card needs a price, so a product without variants is left out.
  const productsWithVariant = matchingProducts.filter((product) => product.variants.length > 0);

  return productsWithVariant.map(toProductCard);
}

function toProductCard(product: ProductFromDb): ProductCardData {
  const firstVariant = product.variants[0];
  const colors = toCardColors(product);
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
    image: colors[0].image,
    colors,
    // Worked out here on the server, so the date is the same wherever the card is rendered.
    badges: getProductBadges({ stock: totalStock, createdAt: product.createdAt }, new Date()),
  };
}

// Each colour once, in variant order, with its photos and the variant quick add would pick.
function toCardColors(product: ProductFromDb): ProductCardColor[] {
  const colorNames = [...new Set(product.variants.map((variant) => variant.color))];

  return colorNames.map((name) => {
    const ofColor = product.variants.filter((variant) => variant.color === name);
    const photo = (position: number) => {
      const image = product.images.find((i) => i.color === name && i.position === position);
      return image ? { url: image.url, alt: image.alt, blurDataUrl: image.blurDataUrl } : null;
    };
    const inStock = ofColor.find((variant) => variant.stock > 0);
    const pricedVariant = inStock ?? ofColor[0];

    return {
      name,
      hex: ofColor[0].colorHex,
      family: ofColor[0].colorFamily,
      image: photo(0),
      hoverImage: photo(1),
      price: pricedVariant.price,
      compareAtPrice: pricedVariant.compareAtPrice,
      variantToAdd: inStock
        ? { id: inStock.id, price: inStock.price, stock: inStock.stock, size: inStock.size }
        : null,
    };
  });
}

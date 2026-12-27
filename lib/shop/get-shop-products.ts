import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  isNotNull,
  lte,
  max,
  min,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/db";
import {
  attributeDefinitions,
  categories,
  productRooms,
  products,
  productVariants,
  rooms,
} from "@/db/schema";
import { getProductCardsByIds } from "@/lib/product/get-product-cards";

import {
  type AttributeFilter,
  type FacetCounts,
  getCategoryAttributes,
  NEW_PRODUCT_DAYS,
  PAGE_SIZE,
  PRICE_STEP,
  type ShopFilterOptions,
  type ShopFilters,
  type ShopSort,
} from "./shop-filters";

// Filtering, counting, sorting and paging all happen in Postgres. Only the 12 products of the
// current page are loaded as cards.

const roundDownToStep = (price: number) => Math.floor(price / PRICE_STEP) * PRICE_STEP;
const roundUpToStep = (price: number) => Math.ceil(price / PRICE_STEP) * PRICE_STEP;

// The variant in the main photos (position 0) sets the price on the card, so the shop filters and
// sorts by it too. The second name lets the query join it next to "all variants" below.
const mainVariant = alias(productVariants, "main_variant");

// One row per product with everything the shop filters, counts or sorts on. Every query below
// reads from this CTE, so the rules (price, sale, stock, colours) live in one place.
const shopRows = db.$with("shop_rows").as(
  db
    .select({
      id: products.id,
      name: products.name,
      categoryName: sql<string>`${categories.name}`.as("category_name"),
      rating: products.ratingAverage,
      reviewCount: products.reviewCount,
      createdAt: products.createdAt,
      deliveryDays: products.deliveryDays,
      details: products.details,
      price: mainVariant.price,
      compareAtPrice: mainVariant.compareAtPrice,
      // The share taken off, or null when the product is not on sale. "On sale" and the discount
      // sort both read this, so they can never disagree.
      discount: sql<number | null>`
        case when ${mainVariant.compareAtPrice} > ${mainVariant.price}
          then (${mainVariant.compareAtPrice} - ${mainVariant.price})::real / ${mainVariant.compareAtPrice}
        end`.as("discount"),
      totalStock: sql<number>`sum(${productVariants.stock})`.as("total_stock"),
      // Cast to text[] so it compares with the plain strings that come from the URL.
      colorFamilies: sql<string[]>`array_agg(distinct ${productVariants.colorFamily}::text)`.as(
        "color_families",
      ),
      // A subquery, not a join: joining rooms too would repeat each variant row once per room and
      // inflate the stock sum above.
      roomSlugs: sql<string[]>`array(
        select ${rooms.slug} from ${productRooms}
        inner join ${rooms} on ${rooms.id} = ${productRooms.roomId}
        where ${productRooms.productId} = ${products.id}
      )`.as("room_slugs"),
    })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .innerJoin(
      mainVariant,
      and(eq(mainVariant.productId, products.id), eq(mainVariant.position, 0)),
    )
    // Every variant again (one row each), summed and collected by the GROUP BY.
    .innerJoin(productVariants, eq(productVariants.productId, products.id))
    // Grouping by the primary keys lets Postgres accept the other columns of those tables as is.
    .groupBy(products.id, categories.id, mainVariant.id),
);

// The plain tests, shared by the filters and by the facet counts.
const isOnSale = () => isNotNull(shopRows.discount);
const isInStock = () => gt(shopRows.totalStock, 0);
const ratedAtLeast = (rating: number) => gte(shopRows.rating, rating);
const deliveredWithin = (days: number) => lte(shopRows.deliveryDays, days);
// ->> reads a detail as text, so numbers and yes/no compare with the URL's strings ("3", "true").
const detail = (key: string) => sql<string | null>`${shopRows.details} ->> ${key}`;

function isNew() {
  const newSince = new Date(Date.now() - NEW_PRODUCT_DAYS * 24 * 60 * 60 * 1000);
  return gte(shopRows.createdAt, newSince);
}

type FilterGroup =
  | "q"
  | "categories"
  | "rooms"
  | "colors"
  | "rating"
  | "delivery"
  | "attributes"
  | "price"
  | "onSale"
  | "isNew"
  | "inStock";

// Each group's WHERE condition, or undefined when the group is not in use. Facet counts skip their
// own group, so they are kept separate.
const conditionFor: Record<FilterGroup, (filters: ShopFilters) => SQL | undefined> = {
  q: ({ q }) => {
    if (!q) return undefined;
    // Drizzle sends the pattern as a bound parameter, never pasted into the SQL text.
    // % and _ are wildcards in ILIKE, so a typed "%" would match everything. Escape them first.
    const escaped = q.replace(/[\\%_]/g, (char) => `\\${char}`);
    const pattern = `%${escaped}%`;
    return or(ilike(shopRows.name, pattern), ilike(shopRows.categoryName, pattern));
  },
  categories: ({ categories }) =>
    categories.length ? inArray(shopRows.categoryName, categories) : undefined,
  // "&&" is Postgres's "the two arrays share at least one value".
  rooms: ({ rooms }) =>
    rooms.length ? sql`${shopRows.roomSlugs} && ${sql.param(rooms)}::text[]` : undefined,
  colors: ({ colors }) =>
    colors.length ? sql`${shopRows.colorFamilies} && ${sql.param(colors)}::text[]` : undefined,
  rating: ({ rating }) => (rating ? ratedAtLeast(rating) : undefined),
  delivery: ({ delivery }) => (delivery ? deliveredWithin(delivery) : undefined),
  // Values within one detail are OR (L-shaped or Modular); different details are AND.
  attributes: ({ attributes }) =>
    and(
      ...Object.entries(attributes).map(([key, values]) =>
        values.length ? sql`${detail(key)} = any(${sql.param(values)}::text[])` : undefined,
      ),
    ),
  price: ({ minPrice, maxPrice }) =>
    and(
      minPrice === null ? undefined : gte(shopRows.price, minPrice),
      maxPrice === null ? undefined : lte(shopRows.price, maxPrice),
    ),
  onSale: ({ onSale }) => (onSale ? isOnSale() : undefined),
  isNew: ({ isNew: newOnly }) => (newOnly ? isNew() : undefined),
  inStock: ({ inStock }) => (inStock ? isInStock() : undefined),
};

const groups = Object.keys(conditionFor) as FilterGroup[];

// Every group's condition joined with AND, leaving out `skippedGroup` (for its facet counts).
// and() drops the undefined ones and returns undefined when none are left, meaning "no WHERE".
// `skippedAttribute` leaves out just one detail, so its own options keep their counts.
function conditionsExcept(
  filters: ShopFilters,
  skippedGroup?: FilterGroup,
  skippedAttribute?: string,
) {
  const kept = skippedAttribute
    ? {
        ...filters,
        attributes: Object.fromEntries(
          Object.entries(filters.attributes).filter(([key]) => key !== skippedAttribute),
        ),
      }
    : filters;

  const conditions = groups
    .filter((group) => group !== skippedGroup)
    .map((group) => conditionFor[group](kept));

  return and(...conditions);
}

const sortOrder: Record<ShopSort, SQL[]> = {
  newest: [desc(shopRows.createdAt)],
  "price-asc": [asc(shopRows.price)],
  "price-desc": [desc(shopRows.price)],
  rating: [desc(shopRows.rating), desc(shopRows.reviewCount)],
  // Products not on sale have no discount (null), so they go last.
  discount: [sql`${shopRows.discount} desc nulls last`],
};

// count(*) of only the rows matching `condition`, so one query can return several counts.
function countWhere(condition: SQL | undefined) {
  return sql<number>`count(*) filter (where ${condition ?? sql`true`})`.mapWith(Number);
}

export async function getShopFilterOptions(): Promise<ShopFilterOptions> {
  const [categoryRows, roomRows, colorRows, priceRows, attributeRows] = await Promise.all([
    db.select({ name: categories.name }).from(categories).orderBy(asc(categories.position)),

    db.select({ slug: rooms.slug, name: rooms.name }).from(rooms).orderBy(asc(rooms.position)),

    // DISTINCT ON keeps the first row of each family: the swatch is the colour of the family's
    // oldest variant. Families come out in the enum's own order.
    db
      .selectDistinctOn([productVariants.colorFamily], {
        family: productVariants.colorFamily,
        hex: productVariants.colorHex,
      })
      .from(productVariants)
      .orderBy(productVariants.colorFamily, productVariants.id),

    db
      .with(shopRows)
      .select({ lowest: min(shopRows.price), highest: max(shopRows.price) })
      .from(shopRows),

    // Each filterable detail with the values its category's products actually have.
    db
      .select({
        category: categories.name,
        key: attributeDefinitions.key,
        label: attributeDefinitions.label,
        type: attributeDefinitions.type,
        options: attributeDefinitions.options,
        values: sql<string[]>`array(
          select distinct ${products.details} ->> ${attributeDefinitions.key}
          from ${products}
          where ${products.categoryId} = ${attributeDefinitions.categoryId}
            and ${products.details} ? ${attributeDefinitions.key}
        )`,
      })
      .from(attributeDefinitions)
      .innerJoin(categories, eq(categories.id, attributeDefinitions.categoryId))
      .where(eq(attributeDefinitions.filterable, true))
      .orderBy(asc(categories.position), asc(attributeDefinitions.position)),
  ]);

  const { lowest, highest } = priceRows[0];

  const attributes: Record<string, AttributeFilter[]> = {};
  for (const row of attributeRows) {
    const values = orderValues(row.type, row.values, row.options);
    // A detail with only one value (or a yes/no nobody has) can't narrow anything down.
    if (row.type === "boolean" ? values.length === 0 : values.length < 2) continue;
    (attributes[row.category] ??= []).push({
      key: row.key,
      label: row.label,
      type: row.type,
      values,
    });
  }

  return {
    categories: categoryRows.map((row) => row.name),
    rooms: roomRows,
    attributes,
    colors: colorRows,
    minPrice: roundDownToStep(lowest ?? 0),
    maxPrice: roundUpToStep(highest ?? 0),
  };
}

// Options in the order the definitions list them, numbers smallest first, and yes/no as just "true".
function orderValues(type: AttributeFilter["type"], values: string[], options: string[] | null) {
  if (type === "boolean") return values.includes("true") ? ["true"] : [];
  if (type === "number") return [...values].sort((a, b) => Number(a) - Number(b));
  return (options ?? []).filter((option) => values.includes(option));
}

async function countMatches(where: SQL | undefined) {
  const [row] = await db.with(shopRows).select({ total: count() }).from(shopRows).where(where);
  return row.total;
}

async function getCategoryCounts(filters: ShopFilters) {
  const rows = await db
    .with(shopRows)
    .select({ category: shopRows.categoryName, total: count() })
    .from(shopRows)
    // Without the details too: they belong to the picked category, and picking another drops them.
    // Counting with them would show every other category as 0.
    .where(conditionsExcept({ ...filters, attributes: {} }, "categories"))
    .groupBy(shopRows.categoryName);

  return Object.fromEntries(rows.map((row) => [row.category, row.total]));
}

async function getRoomCounts(filters: ShopFilters) {
  // Like the colours: one row per room a product is in, then counted per room.
  const roomRows = db.$with("room_rows").as(
    db
      .select({ room: sql<string>`unnest(${shopRows.roomSlugs})`.as("room") })
      .from(shopRows)
      .where(conditionsExcept(filters, "rooms")),
  );

  const rows = await db
    .with(shopRows, roomRows)
    .select({ room: roomRows.room, total: count() })
    .from(roomRows)
    .groupBy(roomRows.room);

  return Object.fromEntries(rows.map((row) => [row.room, row.total]));
}

async function getColorCounts(filters: ShopFilters) {
  // unnest turns each product's family list into one row per family, so GROUP BY can count them.
  // The families are distinct per product, so a product counts once per family.
  const familyRows = db.$with("family_rows").as(
    db
      .select({ family: sql<string>`unnest(${shopRows.colorFamilies})`.as("family") })
      .from(shopRows)
      .where(conditionsExcept(filters, "colors")),
  );

  const rows = await db
    .with(shopRows, familyRows)
    .select({ family: familyRows.family, total: count() })
    .from(familyRows)
    .groupBy(familyRows.family);

  return Object.fromEntries(rows.map((row) => [row.family, row.total]));
}

// For the picked category's details: how many products each value would match, leaving out only
// that detail's own selection.
async function getAttributeCounts(filters: ShopFilters, attributes: AttributeFilter[]) {
  const counts = await Promise.all(
    attributes.map(async (attribute) => {
      const rows = await db
        .with(shopRows)
        .select({ value: detail(attribute.key), total: count() })
        .from(shopRows)
        .where(conditionsExcept(filters, undefined, attribute.key))
        // By position: the key goes in as a parameter twice ($1, $2), so Postgres wouldn't see
        // the two ->> expressions as the same one.
        .groupBy(sql`1`);

      const byValue: Record<string, number> = {};
      for (const row of rows) if (row.value !== null) byValue[row.value] = row.total;
      return [attribute.key, byValue] as const;
    }),
  );

  return Object.fromEntries(counts);
}

// The rating, delivery and offer-flag counts, in one row. Each count skips its own group.
async function getSingleRowCounts(filters: ShopFilters) {
  const forRating = conditionsExcept(filters, "rating");

  const [row] = await db
    .with(shopRows)
    .select({
      ratedFour: countWhere(and(forRating, ratedAtLeast(4))),
      ratedThree: countWhere(and(forRating, ratedAtLeast(3))),
      within7: countWhere(and(conditionsExcept(filters, "delivery"), deliveredWithin(7))),
      within14: countWhere(and(conditionsExcept(filters, "delivery"), deliveredWithin(14))),
      onSale: countWhere(and(conditionsExcept(filters, "onSale"), isOnSale())),
      isNew: countWhere(and(conditionsExcept(filters, "isNew"), isNew())),
      inStock: countWhere(and(conditionsExcept(filters, "inStock"), isInStock())),
    })
    .from(shopRows);

  return row;
}

export async function getShopProducts(filters: ShopFilters, options: ShopFilterOptions) {
  const where = conditionsExcept(filters);
  const attributes = getCategoryAttributes(filters, options);

  // The total is needed before the page query: a page past the end (say, after filters shrank the
  // results) shows the last page, and that offset depends on the total. The facets go along.
  const [total, categoryCounts, roomCounts, colorCounts, otherCounts, attributeCounts] =
    await Promise.all([
      countMatches(where),
      getCategoryCounts(filters),
      getRoomCounts(filters),
      getColorCounts(filters),
      getSingleRowCounts(filters),
      getAttributeCounts(filters, attributes),
    ]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const start = (page - 1) * PAGE_SIZE;

  // No sort ("Recommended") keeps the catalogue order. The id always comes last, so products with
  // the same price or rating keep one order and never move between pages.
  const order = filters.sort ? sortOrder[filters.sort] : [];

  const pageRows = await db
    .with(shopRows)
    .select({ id: shopRows.id })
    .from(shopRows)
    .where(where)
    .orderBy(...order, asc(shopRows.id))
    .limit(PAGE_SIZE)
    .offset(start);

  const pageIds = pageRows.map((row) => row.id);
  const productCards = await getProductCardsByIds(pageIds);

  const facets: FacetCounts = {
    categories: categoryCounts,
    rooms: roomCounts,
    colors: colorCounts,
    rating: { 4: otherCounts.ratedFour, 3: otherCounts.ratedThree },
    delivery: { 7: otherCounts.within7, 14: otherCounts.within14 },
    attributes: attributeCounts,
    onSale: otherCounts.onSale,
    isNew: otherCounts.isNew,
    inStock: otherCounts.inStock,
  };

  return {
    products: productCards,
    total,
    page,
    pageCount,
    // 1-based positions of the first and last product shown, for "Showing 13–24 of 30".
    from: total ? start + 1 : 0,
    to: Math.min(start + PAGE_SIZE, total),
    facets,
  };
}

export type ShopResult = Awaited<ReturnType<typeof getShopProducts>>;

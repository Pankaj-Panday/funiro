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
  or,
  type SQL,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import {
  attributeDefinitions,
  categories,
  colorFamilyEnum,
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

// Each colour of a product once, in the order the card lists them, with the price of the variant
// quick add would pick for it: the colour's first variant in stock, else its first. Mirrors
// toCardColors in get-product-cards.ts, so the shop filters and sorts by the price the card shows.
const colorOptions = sql<string>`(
  select jsonb_agg(
    jsonb_build_object('family', shown.color_family, 'price', shown.price, 'compareAtPrice', shown.compare_at_price)
    order by shown.first_position
  )
  from (
    select distinct on (v.color)
      v.color_family, v.price, v.compare_at_price,
      min(v.position) over (partition by v.color) as first_position
    from ${productVariants} v
    where v.product_id = ${products.id}
    order by v.color, (v.stock > 0) desc, v.position
  ) shown
)`.as("color_options");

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
      dispatchDays: products.dispatchDays,
      details: products.details,
      colorOptions,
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
    // Every variant again (one row each), summed and collected by the GROUP BY.
    .innerJoin(productVariants, eq(productVariants.productId, products.id))
    // Grouping by the primary keys lets Postgres accept the other columns of those tables as is.
    .groupBy(products.id, categories.id),
);

// The card shows the first colour in the colour filter, or the product's first colour without one.
// These read that colour's price, so a filtered card is priced, filtered and sorted the same way.
function shownColorField(colors: string[], field: "price" | "compareAtPrice") {
  const matching = colors.length
    ? sql`where shown.option ->> 'family' = any(${sql.param(colors)}::text[])`
    : sql``;
  return sql<number | null>`(
    select (shown.option ->> ${field})::int
    from jsonb_array_elements(${shopRows.colorOptions}) with ordinality as shown(option, position)
    ${matching}
    order by shown.position
    limit 1
  )`;
}

const shownPrice = (colors: string[]) => shownColorField(colors, "price");

// The share taken off, or null when the shown colour is not on sale. "On sale" and the discount
// sort both read this, so they can never disagree.
function shownDiscount(colors: string[]) {
  const price = shownPrice(colors);
  const compareAtPrice = shownColorField(colors, "compareAtPrice");
  return sql<number | null>`
    case when ${compareAtPrice} > ${price}
      then (${compareAtPrice} - ${price})::real / ${compareAtPrice}
    end`;
}

// The plain tests, shared by the filters and by the facet counts.
const isOnSale = (colors: string[]) => isNotNull(shownDiscount(colors));
const isInStock = () => gt(shopRows.totalStock, 0);
const ratedAtLeast = (rating: number) => gte(shopRows.rating, rating);
const dispatchedWithin = (days: number) => lte(shopRows.dispatchDays, days);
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
  | "dispatch"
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
  dispatch: ({ dispatch }) => (dispatch ? dispatchedWithin(dispatch) : undefined),
  // Values within one detail are OR (L-shaped or Modular); different details are AND.
  attributes: ({ attributes }) =>
    and(
      ...Object.entries(attributes).map(([key, values]) =>
        values.length ? sql`${detail(key)} = any(${sql.param(values)}::text[])` : undefined,
      ),
    ),
  price: ({ minPrice, maxPrice, colors }) =>
    and(
      minPrice === null ? undefined : gte(shownPrice(colors), minPrice),
      maxPrice === null ? undefined : lte(shownPrice(colors), maxPrice),
    ),
  onSale: ({ onSale, colors }) => (onSale ? isOnSale(colors) : undefined),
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

function sortOrder(sort: ShopSort, colors: string[]): SQL[] {
  const orders: Record<ShopSort, () => SQL[]> = {
    newest: () => [desc(shopRows.createdAt)],
    "price-asc": () => [asc(shownPrice(colors))],
    "price-desc": () => [desc(shownPrice(colors))],
    rating: () => [desc(shopRows.rating), desc(shopRows.reviewCount)],
    // Products not on sale have no discount (null), so they go last.
    discount: () => [sql`${shownDiscount(colors)} desc nulls last`],
  };
  return orders[sort]();
}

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
      .select({
        lowest: sql`min(${shownPrice([])})`.mapWith(Number),
        highest: sql`max(${shownPrice([])})`.mapWith(Number),
      })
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

// One count per family, each worked out as if only that family were picked: the price filter then
// reads that family's price, the one its cards would show.
async function getColorCounts(filters: ShopFilters) {
  const families = colorFamilyEnum.enumValues;
  const [row] = await db
    .with(shopRows)
    .select(
      Object.fromEntries(
        families.map((family) => [
          family,
          countWhere(conditionsExcept({ ...filters, colors: [family] })),
        ]),
      ),
    )
    .from(shopRows);

  // Families nobody matches are left out, like before, so their options show 0.
  return Object.fromEntries(Object.entries(row).filter(([, total]) => total > 0));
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

// The rating, dispatch and offer-flag counts, in one row. Each count skips its own group.
async function getSingleRowCounts(filters: ShopFilters) {
  const forRating = conditionsExcept(filters, "rating");

  const [row] = await db
    .with(shopRows)
    .select({
      ratedFour: countWhere(and(forRating, ratedAtLeast(4))),
      ratedThree: countWhere(and(forRating, ratedAtLeast(3))),
      ships1: countWhere(and(conditionsExcept(filters, "dispatch"), dispatchedWithin(1))),
      ships2: countWhere(and(conditionsExcept(filters, "dispatch"), dispatchedWithin(2))),
      onSale: countWhere(and(conditionsExcept(filters, "onSale"), isOnSale(filters.colors))),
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
  const order = filters.sort ? sortOrder(filters.sort, filters.colors) : [];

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
    dispatch: { 1: otherCounts.ships1, 2: otherCounts.ships2 },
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

// Loads the hand-written catalog into the database: `npm run db:seed`.
// Safe to run again: it empties the catalog tables first, so the database always matches the files.

import { sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "../index";
import {
  attributeDefinitions as attributeDefinitionsTable,
  categories,
  productRooms,
  products,
  productVariants,
  reviews as reviewsTable,
  rooms,
} from "../schema";
import { attributeDefinitions } from "./content/attributes";
import { bedProducts } from "./content/products/bed";
import { chairProducts } from "./content/products/chair";
import { diningProducts } from "./content/products/dining";
import { sofaProducts } from "./content/products/sofa";
import { storageProducts } from "./content/products/storage";
import { tableProducts } from "./content/products/table";
import { bedReviews } from "./content/reviews/bed";
import { chairReviews } from "./content/reviews/chair";
import { diningReviews } from "./content/reviews/dining";
import { sofaReviews } from "./content/reviews/sofa";
import { storageReviews } from "./content/reviews/storage";
import { tableReviews } from "./content/reviews/table";
import {
  type AttributeDefinition,
  type CategorySlug,
  categorySlugs,
  type RoomSlug,
  roomSlugs,
  type SeedProduct,
  type SeedReview,
} from "./content/types";

const toSnakeCase = (field: string) =>
  field.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

const categoryNames: Record<CategorySlug, string> = {
  sofa: "Sofas",
  bed: "Beds",
  dining: "Dining",
  chair: "Chairs",
  storage: "Storage",
  table: "Tables",
};

const roomNames: Record<RoomSlug, string> = {
  "living-room": "Living room",
  bedroom: "Bedroom",
  "dining-room": "Dining room",
  study: "Study",
  "kids-room": "Kids' room",
  outdoor: "Outdoor",
  entryway: "Entryway",
  kitchen: "Kitchen",
};

const catalog: SeedProduct[] = [
  ...sofaProducts,
  ...bedProducts,
  ...diningProducts,
  ...chairProducts,
  ...storageProducts,
  ...tableProducts,
];

const allReviews: SeedReview[] = [
  ...sofaReviews,
  ...bedReviews,
  ...diningReviews,
  ...chairReviews,
  ...storageReviews,
  ...tableReviews,
];

// A review can only be written after the product was added, delivered and used for a few days.
const DAYS_OF_USE_BEFORE_REVIEW = 4;

// The database can't check keys inside the details JSON, so each product is checked against its
// category's definitions here. Keys are optional: a dining chair has no table shape.
function detailsSchema(definitions: AttributeDefinition[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const d of definitions) {
    const value =
      d.type === "number"
        ? z.number()
        : d.type === "boolean"
          ? z.boolean()
          : z.enum(d.options as [string, ...string[]]);
    shape[d.key] = value.optional();
  }
  return z.strictObject(shape);
}

function check() {
  const schemas = new Map(categorySlugs.map((c) => [c, detailsSchema(attributeDefinitions[c])]));
  const errors: string[] = [];
  const slugs = new Set<string>();
  const skus = new Set<string>();

  for (const p of catalog) {
    if (slugs.has(p.slug)) errors.push(`${p.slug}: duplicate slug`);
    slugs.add(p.slug);
    const result = schemas.get(p.category)!.safeParse(p.attributes);
    if (!result.success) errors.push(`${p.slug}: ${z.prettifyError(result.error)}`);
    if (!p.variants.length) errors.push(`${p.slug}: no variants`);
    for (const v of p.variants) {
      if (skus.has(v.sku)) errors.push(`${v.sku}: duplicate SKU`);
      skus.add(v.sku);
      if (v.compareAtPrice !== undefined && v.compareAtPrice <= v.price)
        errors.push(`${v.sku}: compareAtPrice must be above price`);
    }
  }

  const productsBySlug = new Map(catalog.map((p) => [p.slug, p]));
  for (const r of allReviews) {
    const product = productsBySlug.get(r.productSlug);
    if (!product) {
      errors.push(`review "${r.title}": no product ${r.productSlug}`);
      continue;
    }
    const earliest = product.dispatchDays + DAYS_OF_USE_BEFORE_REVIEW;
    if (r.daysAgo < earliest || r.daysAgo > product.createdDaysAgo)
      errors.push(
        `review "${r.title}" (${r.productSlug}): daysAgo ${r.daysAgo} must be ${earliest}–${product.createdDaysAgo}`,
      );
  }
  if (errors.length) throw new Error(`Catalog has errors:\n${errors.join("\n")}`);
}

async function seed() {
  check();

  // product_images is left alone: the photo script fills it, and its rows are matched back by slug.
  await db.execute(
    sql`truncate ${reviewsTable}, ${productRooms}, ${productVariants}, ${attributeDefinitionsTable}, ${rooms} restart identity cascade`,
  );

  const categoryRows = await db
    .insert(categories)
    .values(categorySlugs.map((slug, position) => ({ slug, name: categoryNames[slug], position })))
    .onConflictDoUpdate({
      target: categories.slug,
      set: { name: sql`excluded.name`, position: sql`excluded.position` },
    })
    .returning();
  const categoryId = Object.fromEntries(categoryRows.map((c) => [c.slug, c.id]));

  const roomRows = await db
    .insert(rooms)
    .values(roomSlugs.map((slug, position) => ({ slug, name: roomNames[slug], position })))
    .returning();
  const roomId = Object.fromEntries(roomRows.map((r) => [r.slug, r.id]));

  await db.insert(attributeDefinitionsTable).values(
    categorySlugs.flatMap((category) =>
      attributeDefinitions[category].map((d, position) => ({
        categoryId: categoryId[category],
        key: d.key,
        label: d.label,
        type: d.type,
        unit: "unit" in d ? d.unit : null,
        options: d.type === "option" ? [...d.options] : null,
        filterable: d.filterable,
        position,
      })),
    ),
  );

  // Products are upserted by slug so their ids, and the photos linked to them, survive a re-seed.
  const now = Date.now();
  const productRows = await db
    .insert(products)
    .values(
      catalog.map((p) => ({
        slug: p.slug,
        name: p.name,
        categoryId: categoryId[p.category],
        shortDescription: p.shortDescription,
        description: p.description,
        dimensions: p.dimensions,
        weightKg: p.weightKg,
        materials: p.materials,
        care: p.care,
        assembly: p.assembly,
        warrantyMonths: p.warrantyMonths,
        dispatchDays: p.dispatchDays,
        details: p.attributes,
        featured: p.featured ?? false,
        createdAt: new Date(now - p.createdDaysAgo * 86_400_000),
      })),
    )
    .onConflictDoUpdate({
      target: products.slug,
      // Keys are the schema's field names; the values point at the snake_case column of the incoming row.
      set: Object.fromEntries(
        [
          "name",
          "categoryId",
          "shortDescription",
          "description",
          "dimensions",
          "weightKg",
          "materials",
          "care",
          "assembly",
          "warrantyMonths",
          "dispatchDays",
          "details",
          "featured",
          "createdAt",
        ].map((field) => [field, sql.raw(`excluded.${toSnakeCase(field)}`)]),
      ),
    })
    .returning({ id: products.id, slug: products.slug });
  const productId = Object.fromEntries(productRows.map((p) => [p.slug, p.id]));

  // Products removed from the files are removed from the database too.
  await db.execute(
    sql`delete from ${products} where ${products.slug} not in (${sql.join(
      catalog.map((p) => sql`${p.slug}`),
      sql`, `,
    )})`,
  );

  await db.insert(productRooms).values(
    catalog.flatMap((p) =>
      p.rooms.map((room, i) => ({
        productId: productId[p.slug],
        roomId: roomId[room],
        isPrimary: i === 0,
      })),
    ),
  );

  await db.insert(productVariants).values(
    catalog.flatMap((p) =>
      p.variants.map((v, position) => ({
        productId: productId[p.slug],
        sku: v.sku,
        color: v.color,
        colorHex: v.colorHex,
        colorFamily: v.colorFamily,
        size: v.size ?? null,
        price: v.price,
        compareAtPrice: v.compareAtPrice ?? null,
        stock: v.stock,
        position,
      })),
    ),
  );

  await db.insert(reviewsTable).values(
    allReviews.map((r) => ({
      productId: productId[r.productSlug],
      rating: r.rating,
      title: r.title,
      body: r.body,
      author: r.author,
      city: r.city,
      createdAt: new Date(now - r.daysAgo * 86_400_000),
    })),
  );

  // Every product's average and count from its reviews; a product with none gets 0 and 0.
  await db.execute(sql`
    update ${products} set
      rating_average = coalesce(
        (select avg(rating) from ${reviewsTable} where product_id = ${products.id}), 0),
      review_count =
        (select count(*) from ${reviewsTable} where product_id = ${products.id})
  `);

  const variantCount = catalog.reduce((n, p) => n + p.variants.length, 0);
  console.log(
    `Seeded ${categoryRows.length} categories, ${roomRows.length} rooms, ${catalog.length} products, ${variantCount} variants, ${allReviews.length} reviews.`,
  );
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});

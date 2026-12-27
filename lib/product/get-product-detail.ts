import { asc, eq } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { products } from "@/db/schema";
import type { ProductDetail } from "@/types/product/catalog.types";

export async function getProductSlugs() {
  const rows = await db.select({ slug: products.slug }).from(products);
  return rows.map((row) => row.slug);
}

// Wrapped in React's cache so generateMetadata and the page share one query per request.
export const getProductBySlug = cache(async (slug: string): Promise<ProductDetail | undefined> => {
  return db.query.products.findFirst({
    where: eq(products.slug, slug),
    with: {
      category: {
        with: { attributeDefinitions: { orderBy: (t) => [asc(t.position)] } },
      },
      variants: { orderBy: (t) => [asc(t.position)] },
      images: { orderBy: (t) => [asc(t.position)] },
      productRooms: { with: { room: true } },
    },
  });
});

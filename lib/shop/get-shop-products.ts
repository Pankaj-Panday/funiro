import productsList from "@/data/productData";
import { getEffectivePrice } from "@/lib/product-price";
import type { Product } from "@/types/product/product.types";

import {
  type FacetCounts,
  PAGE_SIZE,
  PRICE_STEP,
  ratingOptions,
  type ShopFilterOptions,
  type ShopFilters,
  type ShopSort,
} from "./shop-filters";

// Filtering happens here, on the server, against the static catalogue. When products move to the
// database this file is the only one that has to change.

const roundDownToStep = (price: number) => Math.floor(price / PRICE_STEP) * PRICE_STEP;
const roundUpToStep = (price: number) => Math.ceil(price / PRICE_STEP) * PRICE_STEP;

export function getShopFilterOptions(): ShopFilterOptions {
  const prices = productsList.map(getEffectivePrice);

  return {
    categories: [...new Set(productsList.map((product) => product.category))].sort(),
    colors: [...new Set(productsList.flatMap((product) => product.colors))],
    minPrice: roundDownToStep(Math.min(...prices)),
    maxPrice: roundUpToStep(Math.max(...prices)),
  };
}

type FilterGroup =
  "q" | "categories" | "colors" | "rating" | "price" | "onSale" | "isNew" | "inStock";

// Each group's test. Facet counts skip their own group, so they are kept separate.
const tests: Record<FilterGroup, (product: Product, filters: ShopFilters) => boolean> = {
  // Tags are left out: every product has the same placeholder tags, so they match everything.
  q: (product, { q }) => {
    const search = q.toLowerCase();
    return (
      !search ||
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search)
    );
  },
  categories: (product, { categories }) =>
    !categories.length || categories.includes(product.category),
  colors: (product, { colors }) =>
    !colors.length || product.colors.some((color) => colors.includes(color)),
  rating: (product, { rating }) => !rating || product.rating >= rating,
  price: (product, { minPrice, maxPrice }) => {
    const price = getEffectivePrice(product);
    return (minPrice === null || price >= minPrice) && (maxPrice === null || price <= maxPrice);
  },
  onSale: (product, { onSale }) => !onSale || product.discountPercent > 0,
  isNew: (product, { isNew }) => !isNew || product.isNew,
  inStock: (product, { inStock }) => !inStock || product.stock > 0,
};

const groups = Object.keys(tests) as FilterGroup[];

const matches = (product: Product, filters: ShopFilters, skip?: FilterGroup) =>
  groups.every((group) => group === skip || tests[group](product, filters));

const comparators: Record<ShopSort, (a: Product, b: Product) => number> = {
  "price-asc": (a, b) => getEffectivePrice(a) - getEffectivePrice(b),
  "price-desc": (a, b) => getEffectivePrice(b) - getEffectivePrice(a),
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  discount: (a, b) => b.discountPercent - a.discountPercent,
};

function countBy(products: Product[], keys: (product: Product) => string[]) {
  const counts: Record<string, number> = {};
  for (const product of products) {
    for (const key of new Set(keys(product))) counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

function getFacetCounts(filters: ShopFilters): FacetCounts {
  const without = (group: FilterGroup) =>
    productsList.filter((product) => matches(product, filters, group));

  const forRating = without("rating");

  return {
    categories: countBy(without("categories"), (product) => [product.category]),
    colors: countBy(without("colors"), (product) => product.colors),
    rating: Object.fromEntries(
      ratingOptions.map((r) => [r, forRating.filter((p) => p.rating >= r).length]),
    ) as FacetCounts["rating"],
    onSale: without("onSale").filter((p) => p.discountPercent > 0).length,
    isNew: without("isNew").filter((p) => p.isNew).length,
    inStock: without("inStock").filter((p) => p.stock > 0).length,
  };
}

export function getShopProducts(filters: ShopFilters) {
  const results = productsList.filter((product) => matches(product, filters));
  if (filters.sort) results.sort(comparators[filters.sort]);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  // A page past the end (say, after filters shrank the results) shows the last page instead.
  const page = Math.min(filters.page, pageCount);
  const start = (page - 1) * PAGE_SIZE;

  return {
    products: results.slice(start, start + PAGE_SIZE),
    total: results.length,
    page,
    pageCount,
    // 1-based positions of the first and last product shown, for "Showing 13–24 of 30".
    from: results.length ? start + 1 : 0,
    to: Math.min(start + PAGE_SIZE, results.length),
    facets: getFacetCounts(filters),
  };
}

export type ShopResult = ReturnType<typeof getShopProducts>;

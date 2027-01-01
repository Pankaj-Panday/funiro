import { useEffect, useRef, useState } from "react";

import { idSchema } from "@/lib/id-schema";
import { getWishlistProducts } from "@/lib/wishlist/get-wishlist-products";
import type { ProductCardData } from "@/types/product/catalog.types";

// What is known about a saved id; nothing while its request is on the way.
type Answer = ProductCardData | "gone" | "failed";

// Null when the products couldn't be loaded.
async function fetchProducts(ids: number[]) {
  // One bad id (hand-edited localStorage) would fail the whole request.
  const validIds = ids.filter((id) => idSchema.safeParse(id).success);

  try {
    const result = await getWishlistProducts(validIds);
    return result.ok ? result.products : null;
  } catch (error) {
    console.error("wishlist products load failed", error);
    return null;
  }
}

function toAnswers(ids: number[], products: ProductCardData[] | null) {
  const answers = new Map<number, Answer>();
  for (const id of ids) {
    const product = products?.find((product) => product.id === id);
    answers.set(id, product ?? (products ? "gone" : "failed"));
  }
  return answers;
}

// The products for these ids, in the same order. Each is asked for once, so removing an id sends
// nothing and a new one is fetched alone.
export function useWishlistProducts(ids: number[]) {
  const [answers, setAnswers] = useState<ReadonlyMap<number, Answer>>(new Map());
  const requestedIds = useRef(new Set<number>());

  useEffect(() => {
    const requested = requestedIds.current;
    const newIds = ids.filter((id) => !requested.has(id));
    if (newIds.length === 0) return;
    newIds.forEach((id) => requested.add(id));

    fetchProducts(newIds).then((products) => {
      // Asked for again the next time the list changes or is loaded.
      if (!products) newIds.forEach((id) => requested.delete(id));
      setAnswers((known) => new Map([...known, ...toAnswers(newIds, products)]));
    });
  }, [ids]);

  const products = ids.flatMap((id) => {
    const answer = answers.get(id);
    return typeof answer === "object" ? answer : [];
  });

  return {
    products,
    isPending: ids.some((id) => !answers.has(id)),
    hasFailed: ids.some((id) => answers.get(id) === "failed"),
  };
}

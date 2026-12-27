import { cascadeDelay } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/types/product/catalog.types";

import ProductCard from "./product-card";
import RevealTrigger from "./reveal-trigger";

type Props = {
  products: ProductCardData[];
  // The shop sits beside a sidebar, so it keeps three columns on wide screens.
  columns?: 3 | 4;
  // The shop's colour filter, so each card shows the colour that matched.
  colorFilter?: string[];
};

export default function ProductGrid({ products, columns = 4, colorFilter }: Props) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14",
        columns === 4 ? "my-8 xl:grid-cols-4" : "mb-8",
      )}
    >
      {products.map((product, index) => (
        // Each card watches itself, so every row opens as it scrolls in, not with the first.
        <RevealTrigger as="li" key={product.id} delay={cascadeDelay(index)}>
          <ProductCard product={product} colorFilter={colorFilter} />
        </RevealTrigger>
      ))}
    </ul>
  );
}

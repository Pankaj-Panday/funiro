import { cascadeDelay } from "@/constants/shared/motion.constants";
import type { Product } from "@/types/product/product.types";

import ProductCard from "./product-card";
import RevealTrigger from "./reveal-trigger";

type Props = {
  products: Product[];
};

export default function ProductGrid({ products }: Props) {
  return (
    <ul className="my-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
      {products.map((product, index) => (
        // Each card watches itself, so every row opens as it scrolls in, not with the first.
        <RevealTrigger as="li" key={product.id} delay={cascadeDelay(index)}>
          <ProductCard product={product} />
        </RevealTrigger>
      ))}
    </ul>
  );
}

import ProductSectionHead from "@/components/product/product-section-head";
import ProductGrid from "@/components/shared/product-grid";
import type { ProductCardData } from "@/types/product/catalog.types";

type Props = {
  products: ProductCardData[];
  // The product's room, shown above the title. Missing if it has none.
  roomName?: string;
};

export default function ShopTheRoom({ products, roomName }: Props) {
  if (products.length === 0) return null;

  return (
    <section className="content-container border-border border-t pt-16 lg:pt-20">
      <ProductSectionHead eyebrow={roomName ?? "More to explore"} title="Shop the room" />
      <ProductGrid products={products} />
    </section>
  );
}

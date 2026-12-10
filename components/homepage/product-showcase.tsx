import ShowMoreLink from "@/components/shared/show-more-link";
import productsList from "@/data/productData";

import ProductGrid from "../shared/product-grid";

export default function ProductShowCase() {
  const featuredProducts = productsList.filter((product) => product.featured);

  return (
    <section className="mt-14">
      <div className="content-container">
        <h2 className="text-heading text-ink text-center font-bold">Our Products</h2>
        <p className="text-ink-muted mx-auto mt-2 max-w-xl text-center text-lg">
          A few favourites from the workshop, each one cut, joined and finished by hand in solid
          wood.
        </p>

        <ProductGrid products={featuredProducts} />

        <ShowMoreLink />
      </div>
    </section>
  );
}

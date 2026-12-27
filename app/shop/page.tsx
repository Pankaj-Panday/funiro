import type { Metadata } from "next";

import FeaturesStrip from "@/components/shared/features-strip";
import PageBanner from "@/components/shared/page-banner";
import ProductGrid from "@/components/shared/product-grid";
import Reveal from "@/components/shared/reveal";
import ClearFiltersButton from "@/components/shop/clear-filters-button";
import FilterSidebar from "@/components/shop/filter-sidebar";
import ShopFiltersProvider from "@/components/shop/shop-filters-provider";
import ShopPagination from "@/components/shop/shop-pagination";
import ShopResults from "@/components/shop/shop-results";
import ShopToolbar from "@/components/shop/shop-toolbar";
import { getShopFilterOptions, getShopProducts } from "@/lib/shop/get-shop-products";
import { parseShopFilters, type RawSearchParams } from "@/lib/shop/shop-filters";

export const metadata: Metadata = {
  title: "Shop | Funiro",
};

type Props = {
  searchParams: Promise<RawSearchParams>;
};

export default async function ShopPage({ searchParams }: Props) {
  const [options, rawParams] = await Promise.all([getShopFilterOptions(), searchParams]);
  const filters = parseShopFilters(rawParams, options);
  const { products, total, page, pageCount, from, to, facets } = await getShopProducts(
    filters,
    options,
  );

  return (
    <>
      <PageBanner title="Shop" />

      <ShopFiltersProvider filters={filters}>
        <div className="content-container grid gap-x-10 py-8 lg:grid-cols-[16rem_1fr] xl:gap-x-14">
          <FilterSidebar options={options} facets={facets} />

          <div className="min-w-0 lg:pt-8">
            <Reveal>
              <ShopToolbar options={options} facets={facets} total={total} from={from} to={to} />
            </Reveal>

            <ShopResults>
              {products.length === 0 ? (
                <div className="my-16 flex flex-col items-center gap-5 text-center">
                  <p className="text-subheading font-serif">We could not find a match</p>
                  <p className="text-muted-foreground">
                    Try removing a filter or two to see more of the collection.
                  </p>
                  <ClearFiltersButton />
                </div>
              ) : (
                <ProductGrid products={products} columns={3} colorFilter={filters.colors} />
              )}

              <ShopPagination filters={filters} page={page} pageCount={pageCount} />
            </ShopResults>
          </div>
        </div>
      </ShopFiltersProvider>

      <FeaturesStrip />
    </>
  );
}

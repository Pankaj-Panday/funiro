import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ProductBreadcrumb from "@/components/product/product-breadcrumb";
import ProductGallery from "@/components/product/product-gallery";
import ProductInfo from "@/components/product/product-info";
import ProductReviews from "@/components/product/product-reviews";
import ProductSectionHead from "@/components/product/product-section-head";
import ProductGrid from "@/components/shared/product-grid";
import ShowMoreLink from "@/components/shared/show-more-link";
import { getProductById, getProductIds, getRelatedProducts } from "@/lib/product/get-product";

type Props = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return getProductIds().map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(Number(id));

  if (!product) return {};

  return {
    title: `${product.name} | Funiro`,
    description: product.shortDescription,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = getProductById(Number(id));

  if (!product) notFound();

  const relatedProducts = getRelatedProducts(product);

  return (
    <>
      <ProductBreadcrumb name={product.name} category={product.category} />

      <section className="content-container grid items-start gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:gap-14">
        <ProductGallery key={`gallery-${product.id}`} images={product.images} name={product.name} />
        <div className="lg:sticky lg:top-[calc(var(--spacing-header)+2rem)]">
          <ProductInfo key={`info-${product.id}`} product={product} />
        </div>
      </section>

      <div className="mt-16 lg:mt-24">
        <ProductReviews rating={product.rating} reviewCount={product.reviewCount} />
      </div>

      {relatedProducts.length > 0 && (
        <section className="content-container border-border my-16 border-t pt-16 lg:my-24 lg:pt-20">
          <ProductSectionHead eyebrow="Related products" title="You may also like" />

          <ProductGrid products={relatedProducts} />

          <ShowMoreLink />
        </section>
      )}
    </>
  );
}

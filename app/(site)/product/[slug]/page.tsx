import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ProductBreadcrumb from "@/components/product/product-breadcrumb";
import ProductGallery from "@/components/product/product-gallery";
import ProductInfo from "@/components/product/product-info";
import ProductReviews from "@/components/product/product-reviews";
import ProductSelectionProvider from "@/components/product/product-selection";
import ShopTheRoom from "@/components/product/shop-the-room";
import { getRoomProducts } from "@/lib/product/get-product-cards";
import { getProductBySlug, getProductSlugs } from "@/lib/product/get-product-detail";

type Props = {
  params: Promise<{ slug: string }>;
};

// Pages are built from the database and rebuilt in the background at most once an hour.
export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return {};

  return {
    title: `${product.name} | Funiro`,
    description: product.shortDescription,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  // A product with no variants has nothing to sell.
  if (!product || product.variants.length === 0) notFound();

  const roomProducts = await getRoomProducts(product);
  const primaryRoom =
    product.productRooms.find((productRoom) => productRoom.isPrimary) ?? product.productRooms[0];

  return (
    <>
      <ProductBreadcrumb name={product.name} category={product.category.name} />

      <ProductSelectionProvider key={product.id} variants={product.variants}>
        <section className="content-container grid items-start gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:gap-14">
          <ProductGallery images={product.images} name={product.name} />
          <div className="lg:sticky lg:top-[calc(var(--spacing-header)+2rem)]">
            <ProductInfo product={product} />
          </div>
        </section>
      </ProductSelectionProvider>

      <div className="my-16 lg:my-24">
        <ProductReviews rating={product.ratingAverage} reviewCount={product.reviewCount} />
      </div>

      <div className="mb-16 lg:mb-24">
        <ShopTheRoom products={roomProducts} roomName={primaryRoom?.room.name} />
      </div>
    </>
  );
}

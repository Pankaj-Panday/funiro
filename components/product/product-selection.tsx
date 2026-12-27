"use client";

import { useSearchParams } from "next/navigation";
import {
  createContext,
  type ReactNode,
  Suspense,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from "react";

import type { ProductVariant } from "@/types/product/catalog.types";

type Color = { name: string; hex: string };

type ProductSelection = {
  variant: ProductVariant;
  colors: Color[];
  sizes: string[];
  selectColor: (color: string) => void;
  selectSize: (size: string) => void;
  colorInStock: (color: string) => boolean;
  sizeInStock: (size: string) => boolean;
  // False when the picked colour isn't made in that size, which is different from sold out.
  sizeExists: (size: string) => boolean;
};

const ProductSelectionContext = createContext<ProductSelection | null>(null);

type Props = {
  // Ordered by position, with at least one row.
  variants: ProductVariant[];
  children: ReactNode;
};

const inStock = (variant: ProductVariant | undefined) => !!variant && variant.stock > 0;

// Held in context, not the URL: the gallery and the purchase block both follow the picked colour,
// and reading searchParams would make the page render per request instead of from the ISR cache.
export default function ProductSelectionProvider({ variants, children }: Props) {
  const [variantId, setVariantId] = useState(() => (variants.find(inStock) ?? variants[0]).id);
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];

  const value = useMemo<ProductSelection>(() => {
    // Each colour once, with its swatch hex: the Map keeps one entry per colour name.
    const hexByColor = new Map(variants.map((v) => [v.color, v.colorHex]));
    const colors = [...hexByColor].map(([name, hex]) => ({ name, hex }));

    // Each size once; products without sizes (size is null) get none.
    const allSizes = variants.map((v) => v.size).filter((size) => size !== null);
    const sizes = [...new Set(allSizes)];
    const find = (color: string, size: string | null) =>
      variants.find((v) => v.color === color && v.size === size);

    return {
      variant,
      colors,
      sizes,
      // Sold-out options can be picked too, so their photos and price stay viewable. Keeps the size
      // when that colour comes in it, otherwise takes the colour's first one, in stock if possible.
      selectColor: (color) => {
        const sameSize = find(color, variant.size);
        const ofColor = variants.filter((v) => v.color === color);
        const next = sameSize ?? ofColor.find(inStock) ?? ofColor[0];
        if (next) setVariantId(next.id);
      },
      selectSize: (size) => {
        const next = find(variant.color, size);
        if (next) setVariantId(next.id);
      },
      colorInStock: (color) => variants.some((v) => v.color === color && v.stock > 0),
      sizeInStock: (size) => inStock(find(variant.color, size)),
      sizeExists: (size) => find(variant.color, size) !== undefined,
    };
  }, [variants, variant]);

  // A shop card filtered by colour links here with ?color=<name>; that colour's first variant in
  // stock is picked. Unknown names are ignored.
  function selectUrlColor(color: string) {
    const ofColor = variants.filter((v) => v.color === color);
    const next = ofColor.find(inStock) ?? ofColor[0];
    if (next) setVariantId(next.id);
  }

  return (
    <ProductSelectionContext value={value}>
      <Suspense fallback={null}>
        <UrlColor onColor={selectUrlColor} />
      </Suspense>
      {children}
    </ProductSelectionContext>
  );
}

// useSearchParams on a prerendered (ISR) page renders on the client only, up to the nearest
// Suspense boundary. Reading it here, in an empty component behind its own boundary, keeps the
// gallery and purchase block in the static HTML (with the default colour, so hydration matches)
// and switches to the URL's colour right after.
function UrlColor({ onColor }: { onColor: (color: string) => void }) {
  const color = useSearchParams().get("color");
  const applyColor = useEffectEvent(onColor);

  // Only when the URL's colour changes: a colour the shopper picks afterwards stays picked.
  useEffect(() => {
    if (color) applyColor(color);
  }, [color]);

  return null;
}

export function useProductSelection() {
  const selection = useContext(ProductSelectionContext);
  if (!selection)
    throw new Error("useProductSelection must be used inside ProductSelectionProvider");
  return selection;
}

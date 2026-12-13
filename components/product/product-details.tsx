import Link from "next/link";

import { formatPrice } from "@/components/shared/format-price";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FREE_SHIPPING_THRESHOLD } from "@/constants/shared/brand.constants";
import { colorName } from "@/constants/shared/colors.constants";
import type { Product } from "@/types/product/product.types";

type Props = {
  product: Product;
};

const triggerClass =
  "items-center rounded-none py-4 font-sans text-xs font-medium tracking-widest text-ink hover:text-primary";
const contentClass = "text-ink-muted pb-6 text-sm leading-relaxed";

export default function ProductDetails({ product }: Props) {
  const { longDescription, category, sizes, colors, stock } = product;

  const details = [
    ["Category", category],
    ["Sizes", sizes.join(", ")],
    ["Finishes", colors.map(colorName).join(", ")],
    ["Units in stock", String(stock)],
  ];

  const sections = [
    { title: "Description", content: <p>{longDescription}</p> },
    {
      title: "Details",
      content: (
        <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      title: "Delivery & returns",
      content: (
        <>
          <p>
            Free delivery on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}. Below that, a small
            delivery charge is shown in your cart.
          </p>
          <p>
            <Link href="/returns">Read the returns policy</Link>
          </p>
        </>
      ),
    },
  ];

  return (
    <Accordion className="border-border border-b">
      {sections.map(({ title, content }) => (
        <AccordionItem
          key={title}
          value={title}
          className="border-border border-t not-last:border-b-0"
        >
          <AccordionTrigger className={triggerClass}>{title}</AccordionTrigger>
          <AccordionContent className={contentClass}>{content}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

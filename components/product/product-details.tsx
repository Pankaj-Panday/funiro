import Link from "next/link";

import { formatPrice } from "@/components/shared/format-price";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FREE_SHIPPING_THRESHOLD } from "@/constants/shared/brand.constants";
import { formatDays } from "@/lib/delivery/delivery-estimate";
import type { AttributeDefinition, ProductDetail } from "@/types/product/catalog.types";

type Props = {
  product: ProductDetail;
};

const triggerClass =
  "items-center rounded-none py-4 font-sans text-xs font-medium tracking-widest text-ink hover:text-primary";
const contentClass = "text-ink-muted pb-6 text-sm leading-relaxed";

type AttributeValue = ProductDetail["details"][string];

function formatAttribute({ type, unit }: AttributeDefinition, value: AttributeValue) {
  if (type === "boolean") return value ? "Yes" : "No";
  if (type === "number" && unit) return `${value} ${unit}`;
  return String(value);
}

const formatMonths = (months: number) =>
  months % 12 === 0
    ? `${months / 12} ${months === 12 ? "year" : "years"}`
    : `${months} ${months === 1 ? "month" : "months"}`;

export default function ProductDetails({ product }: Props) {
  const { description, category, details: values, dimensions, weightKg, materials, care } = product;
  const { widthCm, depthCm, heightCm, seatHeightCm } = dimensions;

  // The category's attribute definitions label the JSONB details, in their set order.
  const attributes = category.attributeDefinitions
    .filter((definition) => values[definition.key] !== undefined)
    .map((definition) => [definition.label, formatAttribute(definition, values[definition.key])]);

  const details = [
    ["Category", category.name],
    ...attributes,
    ["Dimensions", `W ${widthCm} × D ${depthCm} × H ${heightCm} cm`],
    ...(seatHeightCm ? [["Seat height", `${seatHeightCm} cm`]] : []),
    ["Weight", `${weightKg} kg`],
    ["Materials", materials.join(", ")],
    ["Assembly", product.assembly],
    ["Warranty", formatMonths(product.warrantyMonths)],
  ];

  const sections = [
    {
      title: "Description",
      content: (
        <div className="grid gap-3">
          {description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ),
    },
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
      title: "Care",
      content: (
        <ul className="grid gap-2">
          {care.map((line) => (
            <li key={line} className="flex gap-3">
              <span aria-hidden className="bg-primary mt-[0.6em] size-1.5 shrink-0 rounded-full" />
              {line}
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "Delivery & returns",
      content: (
        <>
          <p>
            Ships in {formatDays(product.dispatchDays, "working day")}. Delivery time depends on
            your pincode: check it above.
          </p>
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

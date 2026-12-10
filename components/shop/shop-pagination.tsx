import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { type ShopFilters, toShopQuery } from "@/lib/shop/shop-filters";
import { cn } from "@/lib/utils";

type Props = {
  filters: ShopFilters;
  page: number;
  pageCount: number;
};

// First, last, and the pages around the current one; gaps become an ellipsis.
function getPageItems(page: number, pageCount: number) {
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const items: (number | "gap")[] = [];
  let previous = 0;

  for (const number of [...pages].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b)) {
    if (number - previous === 2) items.push(previous + 1);
    else if (number - previous > 2) items.push("gap");
    items.push(number);
    previous = number;
  }
  return items;
}

const stepClass =
  "text-ink hover:text-primary flex h-10 items-center gap-2 text-xs tracking-widest uppercase transition-colors";
const disabledClass = "text-light opacity-50 hover:text-light";
const numberClass =
  "grid h-10 min-w-8 place-content-center border-b border-transparent px-1 text-sm transition-colors";

export default function ShopPagination({ filters, page, pageCount }: Props) {
  if (pageCount <= 1) return null;

  const href = (target: number) => `/shop${toShopQuery({ ...filters, page: target })}`;

  return (
    <nav
      aria-label="Pagination"
      className="border-border mt-16 mb-12 flex items-center justify-between border-t pt-6"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} className={stepClass}>
          <ArrowLeft className="size-3.5" /> <span className="max-sm:sr-only">Previous</span>
        </Link>
      ) : (
        <span aria-hidden className={cn(stepClass, disabledClass)}>
          <ArrowLeft className="size-3.5" /> <span className="max-sm:hidden">Previous</span>
        </span>
      )}

      <ul className="flex items-center gap-4">
        {getPageItems(page, pageCount).map((item, index) => (
          <li key={item === "gap" ? `gap-${index}` : item}>
            {item === "gap" ? (
              <span className="text-muted-foreground grid h-10 place-content-center text-sm">
                …
              </span>
            ) : (
              <Link
                href={href(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  numberClass,
                  item === page ? "text-ink border-ink" : "text-muted-foreground hover:text-ink",
                )}
              >
                {item}
              </Link>
            )}
          </li>
        ))}
      </ul>

      {page < pageCount ? (
        <Link href={href(page + 1)} className={stepClass}>
          <span className="max-sm:sr-only">Next</span> <ArrowRight className="size-3.5" />
        </Link>
      ) : (
        <span aria-hidden className={cn(stepClass, disabledClass)}>
          <span className="max-sm:hidden">Next</span> <ArrowRight className="size-3.5" />
        </span>
      )}
    </nav>
  );
}

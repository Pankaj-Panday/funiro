import FormatPrice, { formatPrice } from "@/components/shared/format-price";
import ProductPhoto from "@/components/shared/product-photo";
import type { CartItem } from "@/types/cart/cart.types";

type Props = {
  items: CartItem[];
};

// Shared by the desktop card, the phone dropdown and the order-placed panel.
export default function OrderSummaryItems({ items }: Props) {
  return (
    <ul className="grid gap-5">
      {items.map(({ id, name, category, image, price, quantity, stock }) => {
        const meta = [category, quantity > 1 && `${formatPrice(price)} each`].filter(Boolean);

        return (
          <li key={id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
            <div className="relative">
              <div className="bg-background relative aspect-4/5 w-16 overflow-hidden">
                <ProductPhoto src={image} alt="" sizes="64px" />
              </div>
              <span className="bg-ink text-background absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-sm px-1 text-xs tabular-nums">
                {quantity}
              </span>
            </div>

            <div className="min-w-0">
              <p className="text-lead/snug font-serif">{name}</p>
              {meta.length > 0 && (
                <p className="text-muted-foreground mt-1 text-xs">{meta.join(" · ")}</p>
              )}
            </div>

            {stock === 0 ? (
              <p className="text-destructive text-sm font-medium">Sold out</p>
            ) : (
              <FormatPrice price={price * quantity} className="text-sm font-medium tabular-nums" />
            )}
          </li>
        );
      })}
    </ul>
  );
}

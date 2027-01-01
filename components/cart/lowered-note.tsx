import Collapse from "@/components/shared/collapse";
import Reveal from "@/components/shared/reveal";
import type { CartItem } from "@/types/cart/cart.types";

type Props = {
  item: CartItem;
  delay?: number;
  // For notes away from the item's row, where the name says which item is meant.
  showName?: boolean;
};

export default function LoweredNote({ item, delay = 0, showName = false }: Props) {
  const { name, stock, lowered } = item;

  return (
    <Collapse open={Boolean(lowered)}>
      <Reveal
        as="p"
        delay={delay}
        className="bg-primary/15 text-dark mt-4 rounded-sm px-3 py-2 text-sm font-medium"
      >
        Only {stock} {showName && `of ${name} `}in stock, so we lowered your quantity to {stock}.
      </Reveal>
    </Collapse>
  );
}

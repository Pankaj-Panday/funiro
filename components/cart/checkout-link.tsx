import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  hasSoldOut: boolean;
  className?: string;
  onClick?: () => void;
};

// The way to checkout, closed while the cart holds something that can't be bought.
export default function CheckoutLink({ hasSoldOut, className, onClick }: Props) {
  if (hasSoldOut) {
    return (
      // The longer label may wrap beside the total on a narrow phone.
      <Button disabled className={cn("text-center whitespace-normal", className)}>
        Remove sold out items
      </Button>
    );
  }

  return (
    <ButtonLink href="/checkout" onClick={onClick} className={className}>
      Check out
    </ButtonLink>
  );
}

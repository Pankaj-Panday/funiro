import { ShoppingCart } from "lucide-react";

import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import { ButtonLink } from "@/components/ui/button";
import { AFTER_HEADING, STAGGER } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";

type Props = {
  delay?: number;
  className?: string;
  onNavigate?: () => void;
};

export default function CartEmpty({ delay = 0, className, onNavigate }: Props) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 text-center", className)}>
      <Reveal delay={delay}>
        <ShoppingCart strokeWidth={1} className="text-light size-10" />
      </Reveal>
      <MaskReveal delay={delay} className="text-heading mt-6 font-medium">
        Your cart is empty
      </MaskReveal>
      <Reveal as="p" delay={delay + AFTER_HEADING} className="text-ink-muted mt-4 text-sm">
        Pieces you add will wait for you here.
      </Reveal>
      <Reveal delay={delay + AFTER_HEADING + STAGGER} className="mt-8">
        <ButtonLink
          href="/shop"
          variant="outline-primary"
          onClick={onNavigate}
          className="h-12 px-8"
        >
          Continue shopping
        </ButtonLink>
      </Reveal>
    </div>
  );
}

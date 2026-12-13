import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";

type Props = {
  eyebrow: string;
  title: string;
};

export default function ProductSectionHead({ eyebrow, title }: Props) {
  return (
    <RevealTrigger className="mb-8 grid gap-2">
      <Reveal
        as="p"
        delay={AFTER_HEADING}
        className="text-muted-foreground text-xs tracking-widest uppercase"
      >
        {eyebrow}
      </Reveal>
      <MaskReveal className="text-ink text-heading font-serif font-medium">{title}</MaskReveal>
    </RevealTrigger>
  );
}

import type { ReactNode } from "react";

import Reveal from "@/components/shared/reveal";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { CheckoutSectionDef } from "@/constants/checkout/checkout.constants";
import { STAGGER } from "@/constants/shared/motion.constants";

type Props = {
  section: CheckoutSectionDef;
  index: number;
  // One-line recap of what was entered; only passed while the section is closed.
  summary?: string;
  children: ReactNode;
};

export default function CheckoutSection({ section, index, summary, children }: Props) {
  return (
    <Reveal delay={index * STAGGER}>
      <AccordionItem
        value={section.id}
        id={`checkout-${section.id}`}
        className="border-border scroll-mt-[calc(var(--spacing-header)+1.5rem)] border-t not-last:border-b-0"
      >
        <AccordionTrigger className="text-ink hover:text-primary items-center rounded-none py-8 font-serif text-base font-normal tracking-normal normal-case sm:py-10">
          <span className="flex min-w-0 flex-col gap-2">
            <span className="flex items-baseline gap-4">
              <span className="text-muted-foreground font-sans text-xs tracking-widest tabular-nums">
                {section.number}
              </span>
              <span className="text-subheading font-medium">{section.title}</span>
            </span>
            {summary && (
              <span className="text-ink-muted truncate font-sans text-sm">{summary}</span>
            )}
          </span>
        </AccordionTrigger>
        <AccordionContent className="pb-8 sm:pb-10">{children}</AccordionContent>
      </AccordionItem>
    </Reveal>
  );
}

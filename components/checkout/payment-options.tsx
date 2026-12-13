import { type Control, Controller } from "react-hook-form";

import Collapse from "@/components/shared/collapse";
import Reveal from "@/components/shared/reveal";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { paymentMethods } from "@/constants/checkout/checkout.constants";
import { STAGGER } from "@/constants/shared/motion.constants";
import type { CheckoutValues } from "@/lib/checkout/checkout-schema";

type Props = {
  control: Control<CheckoutValues>;
};

export default function PaymentOptions({ control }: Props) {
  return (
    <Controller
      name="paymentMethod"
      control={control}
      render={({ field }) => (
        <RadioGroup
          name={field.name}
          value={field.value}
          onValueChange={field.onChange}
          className="gap-3"
        >
          {paymentMethods.map((method, index) => (
            <Reveal key={method.value} delay={index * STAGGER}>
              <label className="border-border not-has-data-checked:hover:border-ring has-data-checked:border-ink has-focus-visible:border-ink block cursor-pointer border px-5 py-4 transition-colors">
                <span className="flex items-center gap-4">
                  <RadioGroupItem
                    value={method.value}
                    className="border-ring data-checked:border-ink [&_[data-slot=radio-group-indicator]>span]:bg-ink size-4.5 data-checked:bg-transparent dark:data-checked:bg-transparent"
                  />
                  <span>{method.label}</span>
                </span>
                <Collapse open={field.value === method.value}>
                  <span className="text-ink-muted block pt-1 pl-8.5 text-sm">
                    {method.value === "cod"
                      ? "You'll pay when your order arrives."
                      : "You'll pay securely on the next screen."}
                  </span>
                </Collapse>
              </label>
            </Reveal>
          ))}
        </RadioGroup>
      )}
    />
  );
}

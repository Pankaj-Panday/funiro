import type { Control } from "react-hook-form";

import FormField from "@/components/shared/form-field";
import { STAGGER } from "@/constants/shared/motion.constants";
import type { CheckoutValues } from "@/lib/checkout/checkout-schema";

type Props = {
  control: Control<CheckoutValues>;
};

export default function ContactFields({ control }: Props) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        control={control}
        name="fullName"
        label="Full name"
        autoComplete="name"
        className="sm:col-span-2"
      />
      <FormField
        control={control}
        name="mobile"
        label="Mobile number"
        prefix="+91"
        autoComplete="tel-national"
        type="tel"
        inputMode="numeric"
        maxLength={10}
        delay={STAGGER}
      />
      <FormField
        control={control}
        name="email"
        label="Email address"
        autoComplete="email"
        type="email"
        inputMode="email"
        delay={STAGGER * 2}
      />
    </div>
  );
}

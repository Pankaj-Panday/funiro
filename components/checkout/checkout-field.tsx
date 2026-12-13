import type { ComponentProps } from "react";
import { type Control, Controller } from "react-hook-form";

import Reveal from "@/components/shared/reveal";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { fieldInputClass, fieldLabelClass } from "@/constants/shared/form.constants";
import type { CheckoutValues } from "@/lib/checkout/checkout-schema";
import { cn } from "@/lib/utils";

export type TextFieldName = Exclude<keyof CheckoutValues, "state" | "paymentMethod">;

type Props = Pick<
  ComponentProps<"input">,
  "autoComplete" | "type" | "inputMode" | "maxLength" | "placeholder"
> & {
  control: Control<CheckoutValues>;
  name: TextFieldName;
  label: string;
  // A fixed cell at the start of the input, such as a country code.
  prefix?: string;
  delay?: number;
  className?: string;
};

export default function CheckoutField({
  control,
  name,
  label,
  prefix,
  delay,
  className,
  ...inputProps
}: Props) {
  return (
    <Reveal delay={delay} className={className}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={name} className={fieldLabelClass}>
              {label}
            </FieldLabel>
            <div className="relative">
              {prefix && (
                <span className="border-border text-ink-muted absolute inset-y-0 left-0 flex items-center border-r px-4 text-base">
                  {prefix}
                </span>
              )}
              <Input
                {...field}
                {...inputProps}
                id={name}
                aria-invalid={fieldState.invalid}
                className={cn(fieldInputClass, prefix && "pl-20")}
              />
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} className="text-xs" />}
          </Field>
        )}
      />
    </Reveal>
  );
}

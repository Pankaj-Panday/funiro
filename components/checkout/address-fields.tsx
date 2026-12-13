import { type Control, Controller } from "react-hook-form";

import FormField from "@/components/shared/form-field";
import Reveal from "@/components/shared/reveal";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { indianStates } from "@/constants/checkout/checkout.constants";
import { fieldLabelClass, fieldSelectClass } from "@/constants/shared/form.constants";
import { STAGGER } from "@/constants/shared/motion.constants";
import type { CheckoutValues } from "@/lib/checkout/checkout-schema";

const stateItems = indianStates.map((state) => ({ label: state, value: state }));

type Props = {
  control: Control<CheckoutValues>;
};

export default function AddressFields({ control }: Props) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        control={control}
        name="building"
        label="Flat, house no., apartment"
        autoComplete="address-line1"
        className="sm:col-span-2"
      />
      <FormField
        control={control}
        name="area"
        label="Area, street, sector, village"
        autoComplete="address-line2"
        className="sm:col-span-2"
        delay={STAGGER}
      />
      <FormField
        control={control}
        name="landmark"
        label="Landmark (optional)"
        autoComplete="off"
        placeholder="E.g. near Apollo Hospital"
        delay={STAGGER * 2}
      />
      <FormField
        control={control}
        name="pincode"
        label="Pincode"
        autoComplete="postal-code"
        inputMode="numeric"
        maxLength={6}
        delay={STAGGER * 3}
      />
      <FormField
        control={control}
        name="city"
        label="Town / city"
        autoComplete="address-level2"
        delay={STAGGER * 4}
      />

      <Reveal delay={STAGGER * 5}>
        <Controller
          name="state"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="state" className={fieldLabelClass}>
                State
              </FieldLabel>
              <Select
                items={stateItems}
                name={field.name}
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? "")}
                onOpenChange={(open) => !open && field.onBlur()}
                modal={false}
              >
                <SelectTrigger
                  id="state"
                  aria-invalid={fieldState.invalid}
                  className={fieldSelectClass}
                >
                  <SelectValue placeholder="Select your state" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} className="max-h-72">
                  {stateItems.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      className="cursor-pointer text-base"
                    >
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} className="text-xs" />}
            </Field>
          )}
        />
      </Reveal>
    </div>
  );
}

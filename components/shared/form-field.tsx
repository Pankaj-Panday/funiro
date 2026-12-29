import type { ComponentProps, ReactNode } from "react";
import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form";

import Reveal from "@/components/shared/reveal";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fieldInputClass, fieldLabelClass } from "@/constants/shared/form.constants";
import { cn } from "@/lib/utils";

type Props<T extends FieldValues> = Pick<
  ComponentProps<"input">,
  "autoComplete" | "type" | "inputMode" | "maxLength" | "placeholder"
> & {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  // A fixed cell at the start of the input, such as a country code.
  prefix?: string;
  // A control at the end of the input, such as a show password toggle.
  suffix?: ReactNode;
  // Renders a textarea this many rows tall instead of a one-line input.
  rows?: number;
  delay?: number;
  className?: string;
};

// A labelled text field wired to react-hook-form, with its error shown below it.
export default function FormField<T extends FieldValues>({
  control,
  name,
  label,
  prefix,
  suffix,
  rows,
  delay,
  className,
  type,
  inputMode,
  ...sharedProps
}: Props<T>) {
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
            {rows ? (
              <Textarea
                {...field}
                {...sharedProps}
                id={name}
                rows={rows}
                aria-invalid={fieldState.invalid}
                className={cn(fieldInputClass, "field-sizing-fixed h-auto py-3")}
              />
            ) : (
              <div className="relative">
                {prefix && (
                  <span className="border-border text-ink-muted absolute inset-y-0 left-0 flex items-center border-r px-4 text-base">
                    {prefix}
                  </span>
                )}
                <Input
                  {...field}
                  {...sharedProps}
                  id={name}
                  type={type}
                  inputMode={inputMode}
                  aria-invalid={fieldState.invalid}
                  className={cn(fieldInputClass, prefix && "pl-20", suffix && "pr-20")}
                />
                {suffix && <span className="absolute inset-y-0 right-0">{suffix}</span>}
              </div>
            )}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} className="text-xs" />}
          </Field>
        )}
      />
    </Reveal>
  );
}

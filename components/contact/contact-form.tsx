"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import Reveal from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { STAGGER } from "@/constants/shared/motion.constants";
import { contactSchema, type ContactValues } from "@/lib/contact/contact-schema";
import { sendMessage } from "@/lib/contact/send-message";

const fieldClass =
  "border-light placeholder:text-light focus-visible:border-primary focus-visible:ring-primary h-auto rounded-[10px] px-7 py-5 focus-visible:ring-1";
const labelClass = "text-dark mb-5.5 text-base leading-normal";

const fields: {
  name: keyof ContactValues;
  label: string;
  placeholder: string;
  type?: string;
  multiline?: boolean;
}[] = [
  { name: "name", label: "Your name", placeholder: "Abc", type: "text" },
  { name: "email", label: "Email address", placeholder: "Abc@def.com", type: "email" },
  { name: "subject", label: "Subject", placeholder: "This is optional", type: "text" },
  { name: "message", label: "Message", placeholder: "Hi! I'd like to ask about", multiline: true },
];

export default function ContactForm() {
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  async function onSubmit(values: ContactValues) {
    setStatus(null);
    try {
      const result = await sendMessage(values);
      if (result.ok) {
        form.reset();
        setStatus({ ok: true, text: "Thanks! We'll get back to you within one working day." });
      } else {
        setStatus({ ok: false, text: result.error });
      }
    } catch {
      setStatus({ ok: false, text: "Something went wrong. Please try again." });
    }
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="w-full space-y-9 md:max-w-lg"
    >
      {fields.map(({ name, label, placeholder, type, multiline }, index) => (
        <Reveal key={name} delay={index * STAGGER}>
          <Controller
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-0">
                <FieldLabel htmlFor={name} className={labelClass}>
                  {label}
                </FieldLabel>
                {multiline ? (
                  <Textarea
                    {...field}
                    id={name}
                    rows={5}
                    placeholder={placeholder}
                    aria-invalid={fieldState.invalid}
                    className={`${fieldClass} field-sizing-fixed`}
                  />
                ) : (
                  <Input
                    {...field}
                    id={name}
                    type={type}
                    autoComplete="off"
                    placeholder={placeholder}
                    aria-invalid={fieldState.invalid}
                    className={fieldClass}
                  />
                )}
                {fieldState.invalid && <FieldError errors={[fieldState.error]} className="mt-2" />}
              </Field>
            )}
          />
        </Reveal>
      ))}

      <Reveal delay={fields.length * STAGGER} className="space-y-4">
        <Button
          type="submit"
          size="none"
          disabled={form.formState.isSubmitting}
          className="px-20 py-3.75 text-sm"
        >
          Send
        </Button>
        {status && (
          <p
            role={status.ok ? "status" : "alert"}
            className={status.ok ? "text-dark text-base" : "text-destructive text-base"}
          >
            {status.text}
          </p>
        )}
      </Reveal>
    </form>
  );
}

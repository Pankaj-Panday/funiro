"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import FormField from "@/components/shared/form-field";
import Reveal from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { STAGGER } from "@/constants/shared/motion.constants";
import { contactSchema, type ContactValues } from "@/lib/contact/contact-schema";
import { sendMessage } from "@/lib/contact/send-message";
import { cn } from "@/lib/utils";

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
      className="grid w-full gap-5 sm:grid-cols-2 md:max-w-lg"
    >
      <FormField control={form.control} name="name" label="Your name" autoComplete="name" />
      <FormField
        control={form.control}
        name="email"
        label="Email address"
        type="email"
        inputMode="email"
        autoComplete="email"
        delay={STAGGER}
      />
      <FormField
        control={form.control}
        name="subject"
        label="Subject (optional)"
        maxLength={120}
        delay={STAGGER * 2}
        className="sm:col-span-2"
      />
      <FormField
        control={form.control}
        name="message"
        label="Message"
        placeholder="Hi! I'd like to ask about"
        rows={5}
        delay={STAGGER * 3}
        className="sm:col-span-2"
      />

      <Reveal delay={STAGGER * 4} className="pt-3 sm:col-span-2">
        <Button type="submit" disabled={form.formState.isSubmitting} className="h-13 w-full">
          Send
        </Button>
        {status && (
          <p
            role={status.ok ? "status" : "alert"}
            className={cn("mt-4 text-sm", status.ok ? "text-ink" : "text-destructive")}
          >
            {status.text}
          </p>
        )}
      </Reveal>
    </form>
  );
}

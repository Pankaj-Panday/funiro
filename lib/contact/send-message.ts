"use server";

import { contactSchema, type ContactValues } from "@/lib/contact/contact-schema";

export type SendMessageResult = { ok: true } | { ok: false; error: string };

export async function sendMessage(values: ContactValues): Promise<SendMessageResult> {
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please check the form and try again." };
  }

  // A database replaces this log later.
  console.info("contact message", parsed.data);
  return { ok: true };
}

"use server";

import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { contactSchema, type ContactValues } from "@/lib/contact/contact-schema";

export type SendMessageResult = { ok: true } | { ok: false; error: string };

export async function sendMessage(values: ContactValues): Promise<SendMessageResult> {
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please check the form and try again." };
  }

  try {
    await db.insert(contactMessages).values(parsed.data);
  } catch (error) {
    console.error("contact message failed", error);
    return { ok: false, error: "We couldn't send your message right now. Please try again." };
  }
  return { ok: true };
}

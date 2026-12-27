"use server";

import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";

import { newsletterSchema } from "./newsletter-schema";

export type NewsletterState =
  { status: "idle" } | { status: "error"; message: string } | { status: "success" };

export async function subscribe(
  _prevState: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter a valid email address",
    };
  }

  try {
    // Signing up twice is not an error: the address is already on the list.
    await db
      .insert(newsletterSubscribers)
      .values({ email: parsed.data.email })
      .onConflictDoNothing();
  } catch (error) {
    console.error("newsletter signup failed", error);
    return { status: "error", message: "We couldn't sign you up right now. Please try again." };
  }

  return { status: "success" };
}

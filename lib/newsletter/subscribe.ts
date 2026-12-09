"use server";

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

  // Placeholder until the database exists: replace this log with the insert.
  console.info("newsletter signup", parsed.data.email);

  return { status: "success" };
}

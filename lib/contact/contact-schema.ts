import { z } from "zod";

// Shared by the contact form and the send-message server action, so both enforce the same rules.
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100, "Keep the name under 100 characters"),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  subject: z.string().trim().max(120, "Keep the subject under 120 characters"),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(2000, "Keep the message under 2000 characters"),
});

export type ContactValues = z.infer<typeof contactSchema>;

import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100, "Keep the name under 100 characters"),
  email,
  // Better Auth's own limits, so it never rejects a password this form accepted.
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128, "Keep the password under 128 characters"),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;

// Where to go after logging in. The value comes from the URL, so anything that would leave this
// site becomes "/". Resolving it catches forms like "/\evil.com" that a prefix check lets through.
export function safeNextPath(next: string | null) {
  if (!next?.startsWith("/")) return "/";

  const base = "http://same.site";
  const url = new URL(next, base);
  if (url.origin !== base || url.pathname.startsWith("//")) return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}

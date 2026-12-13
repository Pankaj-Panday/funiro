import Link from "next/link";

import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

export default function PrivacyNote({ className }: Props) {
  return (
    <p className={cn("text-muted-foreground text-xs/relaxed", className)}>
      Your personal data will be used to process your order and support your experience, as
      described in our{" "}
      <Link
        href="/privacy"
        className="decoration-ring hover:text-primary underline underline-offset-3 transition-colors"
      >
        privacy policy
      </Link>
      .
    </p>
  );
}

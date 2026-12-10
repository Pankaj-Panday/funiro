"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchFormProps {
  // Called after a successful submit, or when Escape is pressed.
  onDone: () => void;
  autoFocus?: boolean;
  className?: string;
  // "underline": no box, just a bottom rule (mobile menu and desktop header).
  variant?: "default" | "underline";
}

export default function SearchForm({
  onDone,
  autoFocus,
  className,
  variant = "default",
}: SearchFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(() =>
    pathname === "/shop" ? (searchParams.get("q") ?? "") : "",
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const term = value.trim();
    if (!term) return;
    router.push(`/shop?q=${encodeURIComponent(term)}`);
    onDone();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("flex items-center gap-3", className)}
    >
      <div className="relative flex-1">
        <Search
          aria-hidden
          className={cn(
            "text-muted-foreground pointer-events-none absolute top-1/2 -translate-y-1/2",
            variant === "underline" ? "left-0 size-5" : "left-3 size-4",
          )}
        />
        <Input
          type="search"
          name="q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onDone();
          }}
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder="Search furniture…"
          aria-label="Search furniture"
          className={cn(
            "focus-visible:border-primary focus-visible:ring-0 [&::-webkit-search-cancel-button]:appearance-none",
            variant === "underline"
              ? "border-ink h-12 rounded-none border-0 border-b bg-transparent pl-8 text-base shadow-none dark:bg-transparent"
              : "border-border h-10 rounded-sm pl-9 text-sm",
          )}
        />
      </div>
    </form>
  );
}

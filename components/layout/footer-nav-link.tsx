"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type FooterNavLinkProps = {
  href: string;
  label: string;
};

export default function FooterNavLink({ href, label }: FooterNavLinkProps) {
  const pathname = usePathname();

  return (
    <Link
      href={href}
      className={cn(
        "hover:text-primary font-medium capitalize transition-colors",
        pathname === href && "text-primary",
      )}
    >
      {label}
    </Link>
  );
}

import Link from "next/link";
import { Fragment } from "react";

import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

type Props = {
  name: string;
  category: string;
};

export default function ProductBreadcrumb({ name, category }: Props) {
  const links = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: category, href: `/shop?category=${encodeURIComponent(category)}` },
  ];

  return (
    <RevealTrigger className="content-container my-6 lg:mt-8">
      <Reveal>
        <Breadcrumb>
          <BreadcrumbList className="text-muted-foreground gap-2 text-xs sm:gap-2">
            {links.map((link) => (
              <Fragment key={link.href}>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href={link.href} />}>{link.label}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
              </Fragment>
            ))}
            <BreadcrumbItem>
              <BreadcrumbPage className="text-ink">{name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Reveal>
    </RevealTrigger>
  );
}

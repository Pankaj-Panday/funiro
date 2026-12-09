"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navItems } from "@/constants/header/header.constants";

import Logo from "../shared/logo";
import CartIcon from "./cart-icon";
import { HamburgerIcon } from "./hamburger-icon";
import WishlistIcon from "./wishlist-icon";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu when the viewport grows to the desktop layout.
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <header className="bg-background sticky top-0 z-50">
        <div className="content-container h-header flex items-center justify-between gap-12.5">
          <Logo />

          <div className="hidden w-[62%] justify-between gap-12.5 lg:flex">
            <nav className="w-[48%] max-lg:w-auto">
              <ul className="flex justify-between gap-7.5">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`after:bg-primary hover:text-primary relative font-medium capitalize transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100 ${
                        pathname === item.href
                          ? "text-primary after:scale-x-100"
                          : "text-dark after:scale-x-0"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="text-dark [&_a:hover]:text-primary w-[15%] max-lg:w-auto [&_a]:transition-colors">
              <ul className="flex justify-between gap-3.75">
                <li>
                  <Link href="#">
                    <User className="h-5 w-5" />
                  </Link>
                </li>

                <li>
                  <Link href="/wishlist">
                    <WishlistIcon />
                  </Link>
                </li>

                <li>
                  <Link href="/cart">
                    <CartIcon />
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <Sheet open={open} onOpenChange={setOpen}>
        <div className="pointer-events-none fixed inset-x-0 top-0 z-50 lg:hidden">
          <div className="content-container h-header flex items-center justify-end">
            <SheetTrigger
              render={
                <HamburgerIcon
                  open={open}
                  onClick={() => setOpen((prev) => !prev)}
                  className="pointer-events-auto"
                />
              }
            />
          </div>
        </div>

        <SheetContent
          side="right"
          showCloseButton={false}
          className="top-header data-[side=right]:top-header h-[calc(100%-var(--header-height))] w-screen items-center justify-start gap-7.5 overflow-y-auto pt-6.5 data-[side=right]:h-[calc(100%-var(--header-height))] data-[side=right]:w-screen data-[side=right]:sm:max-w-120"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>

          <nav aria-label="secondary" className="[&_a:hover]:text-primary [&_a]:transition-colors">
            <ul className="flex gap-10.25">
              <li>
                <SheetClose nativeButton={false} render={<Link href="#" />}>
                  <User className="h-5 w-5" />
                </SheetClose>
              </li>

              <li>
                <SheetClose nativeButton={false} render={<Link href="/wishlist" />}>
                  <WishlistIcon />
                </SheetClose>
              </li>

              <li>
                <SheetClose nativeButton={false} render={<Link href="/cart" />}>
                  <CartIcon />
                </SheetClose>
              </li>
            </ul>
          </nav>

          <nav aria-label="primary">
            <ul className="flex flex-col items-center gap-7.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <SheetClose
                    nativeButton={false}
                    render={
                      <Link
                        href={item.href}
                        className={`hover:text-primary font-medium capitalize transition-colors ${
                          pathname === item.href ? "text-primary" : "text-dark"
                        }`}
                      />
                    }
                  >
                    {item.label}
                  </SheetClose>
                </li>
              ))}
            </ul>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}

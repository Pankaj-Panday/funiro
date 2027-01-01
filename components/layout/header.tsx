"use client";

import { Search, User, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navItems } from "@/constants/header/header.constants";
import { categories } from "@/constants/homepage/homepage";
import { EASE_EXPO_OUT } from "@/constants/shared/motion.constants";
import { useAccountSync } from "@/hooks/use-account-sync";
import { authClient } from "@/lib/auth/auth-client";

import CartButton from "../cart/cart-button";
import CartSheet from "../cart/cart-sheet";
import Logo from "../shared/logo";
import CartIcon from "./cart-icon";
import { HamburgerIcon } from "./hamburger-icon";
import { MENU_FADE, MENU_ITEM } from "./menu-motion";
import MobileMenuRooms from "./mobile-menu-rooms";
import SearchForm from "./search-form";
import WishlistIcon from "./wishlist-icon";

export default function Header() {
  const pathname = usePathname();
  // Asked from the browser, because reading the session on the server would stop every page under
  // this header from being prerendered.
  const { data: session } = authClient.useSession();
  useAccountSync();
  const accountHref = session ? "/account" : "/login";
  const accountLinks = [
    { href: accountHref, label: "Account", icon: <User className="size-5" /> },
    { href: "/wishlist", label: "Wishlist", icon: <WishlistIcon /> },
    { href: "/cart", label: "Cart", icon: <CartIcon /> },
  ];
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchToggleRef = useRef<HTMLButtonElement>(null);

  // Hand focus back to the toggle so keyboard users stay where they were.
  function closeSearch() {
    setSearchOpen(false);
    searchToggleRef.current?.focus();
  }
  const reduceMotion = useReducedMotion();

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
        <div className="wide-container h-header flex items-center justify-between gap-12.5">
          <Logo />

          <div className="relative hidden w-[62%] justify-between gap-12.5 lg:flex">
            {/* From xl up the search field fits between the links and the icons; on narrower
                desktops it needs the links' space, so they fade out while it is open. */}
            <nav
              className={`w-[48%] transition-opacity duration-300 max-lg:w-auto ${searchOpen ? "max-xl:pointer-events-none max-xl:opacity-0" : ""}`}
            >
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

            <nav className="text-dark [&_a:hover]:text-primary w-[20%] max-lg:w-auto [&_a]:transition-colors">
              <ul className="flex justify-between gap-3.75">
                {/* The field grows left from the icon; the icon itself turns into the close
                    button, so opening and closing happen under the same cursor position. */}
                <li className="relative flex items-center">
                  <AnimatePresence>
                    {searchOpen && (
                      <motion.div
                        key="search"
                        initial={{ opacity: 0, clipPath: "inset(0 0 0 100%)" }}
                        animate={{ opacity: 1, clipPath: "inset(0 0 0 0%)" }}
                        exit={{ opacity: 0, clipPath: "inset(0 0 0 100%)" }}
                        transition={{ duration: reduceMotion ? 0 : 0.5, ease: EASE_EXPO_OUT }}
                        className="absolute top-1/2 right-full mr-4 w-44 -translate-y-1/2"
                      >
                        <Suspense fallback={null}>
                          <SearchForm
                            autoFocus
                            variant="underline"
                            onDone={closeSearch}
                            className="w-full"
                          />
                        </Suspense>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    ref={searchToggleRef}
                    type="button"
                    aria-label={searchOpen ? "Close search" : "Search"}
                    aria-expanded={searchOpen}
                    onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
                    className="hover:text-primary grid cursor-pointer place-items-center transition-colors"
                  >
                    {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
                  </button>
                </li>

                <li>
                  <Link href={accountHref}>
                    <User className="size-5" />
                  </Link>
                </li>

                <li>
                  <Link href="/wishlist">
                    <WishlistIcon />
                  </Link>
                </li>

                <li>
                  <CartButton />
                </li>
              </ul>
            </nav>
          </div>

          {/* The margin leaves room for the hamburger, which sits in its own layer above the menu sheet.
              Hidden while the menu is open, because the menu has its own cart link. */}
          <div
            className={`mr-14 transition-[opacity,visibility] duration-300 lg:hidden ${open ? "invisible opacity-0" : ""}`}
          >
            <CartButton />
          </div>
        </div>
      </header>

      <CartSheet />

      {/* Mobile Menu */}
      <Sheet open={open} onOpenChange={setOpen}>
        <div className="pointer-events-none fixed inset-x-0 top-0 z-50 lg:hidden">
          <div className="wide-container h-header flex items-center justify-end">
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
          className="top-header data-[side=right]:top-header h-[calc(100%-var(--header-height))] w-screen gap-0 overflow-y-auto data-[side=right]:h-[calc(100%-var(--header-height))] data-[side=right]:w-screen data-[side=right]:sm:max-w-120"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>

          <motion.div
            initial="hidden"
            animate="visible"
            className="content-container flex min-h-full flex-col pt-6"
          >
            <motion.div variants={MENU_ITEM} custom={0}>
              <Suspense fallback={null}>
                <SearchForm onDone={() => setOpen(false)} variant="underline" className="w-full" />
              </Suspense>
            </motion.div>

            <nav aria-label="primary" className="mt-7">
              <ul>
                {navItems.map((item, index) => (
                  <motion.li key={item.href} variants={MENU_ITEM} custom={index + 1}>
                    <SheetClose
                      nativeButton={false}
                      render={
                        <Link
                          href={item.href}
                          className={`hover:text-primary text-heading block py-1.5 font-serif font-medium capitalize transition-colors ${
                            pathname === item.href ? "text-primary" : "text-dark"
                          }`}
                        />
                      }
                    >
                      {item.label}
                    </SheetClose>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <MobileMenuRooms className="mt-8" firstIndex={navItems.length + 1} />

            <motion.nav
              aria-label="secondary"
              variants={MENU_FADE}
              custom={navItems.length + 1 + categories.length + 1}
              className="border-border text-dark [&_a:hover]:text-primary mt-auto border-t pt-4 pb-6 [&_a]:transition-colors"
            >
              <ul className="grid grid-cols-3">
                {accountLinks.map(({ href, label, icon }) => (
                  <li key={label}>
                    <SheetClose
                      nativeButton={false}
                      render={
                        <Link href={href} className="flex flex-col items-center gap-2 py-2" />
                      }
                    >
                      {icon}
                      <span className="text-xs">{label}</span>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </motion.nav>
          </motion.div>
        </SheetContent>
      </Sheet>
    </>
  );
}

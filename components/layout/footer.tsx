import { Button } from "@/components/ui/button";
import { helpLinks, navLinks } from "@/constants/footer/footer.constants";

import Logo from "../shared/logo";
import FooterNavLink from "./footer-nav-link";

export default function Footer() {
  return (
    <footer className="border-dark/20 text-dark bg-background border-t">
      <div className="content-container">
        <div className="mt-[50px] flex flex-col gap-[50px] lg:flex-row lg:justify-between">
          {/* Logo */}
          <div>
            <div className="mb-5 lg:mb-8">
              <Logo small />
            </div>

            <p className="text-light">
              400 University Drive Suite 200 Coral
              <br />
              Gables,
              <br />
              FL 33134 USA
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-light mb-5 font-medium capitalize lg:mb-8">Links</h4>

            <ul className="space-y-3.5 lg:space-y-5">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <FooterNavLink href={item.href} label={item.label} />
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-light mb-5 font-medium capitalize lg:mb-8">Help</h4>

            <ul className="space-y-3.5 lg:space-y-5">
              {helpLinks.map((item) => (
                <li key={item.href}>
                  <FooterNavLink href={item.href} label={item.label} />
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-light mb-5 font-medium capitalize lg:mb-8">Newsletter</h4>

            <form className="flex flex-wrap gap-3">
              <input
                type="email"
                placeholder="Enter Your Email Address"
                autoComplete="off"
                className="border-dark placeholder:text-light w-[200px] border-0 border-b bg-transparent px-[2px] py-[9px] text-sm outline-none placeholder:text-sm placeholder:font-normal"
              />

              <Button
                type="submit"
                variant="text"
                size="none"
                className="border-dark border-0 border-b px-[2px] py-[9px] text-sm"
              >
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <hr className="border-border mt-12" />

        <p className="my-[35px]">{new Date().getFullYear()} Funiro. All rights reserved.</p>
      </div>
    </footer>
  );
}

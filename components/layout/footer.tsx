import { helpLinks, navLinks } from "@/constants/footer/footer.constants";
import { brand } from "@/constants/shared/brand.constants";

import Logo from "../shared/logo";
import FooterNavLink from "./footer-nav-link";
import NewsletterForm from "./newsletter-form";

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

            <address className="text-light not-italic">
              {brand.addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </address>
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

            <NewsletterForm />
          </div>
        </div>

        <hr className="border-border mt-12" />

        <p className="my-[35px]">© {new Date().getFullYear()} Funiro. All rights reserved.</p>
      </div>
    </footer>
  );
}

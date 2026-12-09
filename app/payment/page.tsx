import type { Metadata } from "next";

import ContentPage from "@/components/shared/content-page";
import { contentPages } from "@/constants/content-pages/content-pages.constants";

export const metadata: Metadata = {
  title: `${contentPages.payment.title} | Funiro`,
  description: contentPages.payment.description,
};

export default function PaymentPage() {
  return <ContentPage page={contentPages.payment} />;
}

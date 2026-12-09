import type { Metadata } from "next";

import ContentPage from "@/components/shared/content-page";
import { contentPages } from "@/constants/content-pages/content-pages.constants";

export const metadata: Metadata = {
  title: `${contentPages.privacy.title} | Funiro`,
  description: contentPages.privacy.description,
};

export default function PrivacyPage() {
  return <ContentPage page={contentPages.privacy} />;
}

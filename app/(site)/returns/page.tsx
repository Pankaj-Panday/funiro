import type { Metadata } from "next";

import ContentPage from "@/components/shared/content-page";
import { contentPages } from "@/constants/content-pages/content-pages.constants";

export const metadata: Metadata = {
  title: `${contentPages.returns.title} | Funiro`,
  description: contentPages.returns.description,
};

export default function ReturnsPage() {
  return <ContentPage page={contentPages.returns} />;
}

import FeaturesStrip from "@/components/shared/features-strip";
import PageBanner from "@/components/shared/page-banner";
import type { ContentPageData } from "@/constants/content-pages/content-pages.constants";

type Props = {
  page: ContentPageData;
};

export default function ContentPage({ page }: Props) {
  return (
    <>
      <PageBanner title={page.title} />

      <div className="content-container mt-16 mb-16 max-w-3xl space-y-10 md:space-y-12">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-dark text-subheading mb-4 font-bold">{section.heading}</h2>
            <div className="space-y-4">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-body leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <FeaturesStrip />
    </>
  );
}

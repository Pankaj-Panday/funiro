import Reveal from "@/components/shared/reveal";
import type { FacetCounts, ShopFilterOptions } from "@/lib/shop/shop-filters";

import FilterGroups from "./filter-groups";
import FilterSidebarHeader from "./filter-sidebar-header";

type Props = {
  options: ShopFilterOptions;
  facets: FacetCounts;
};

export default function FilterSidebar({ options, facets }: Props) {
  return (
    <aside className="hidden lg:block">
      <Reveal className="top-header sticky max-h-[calc(100vh-var(--header-height))] scrollbar-none overflow-y-auto py-8 pr-4">
        <FilterSidebarHeader />
        <FilterGroups options={options} facets={facets} />
      </Reveal>
    </aside>
  );
}

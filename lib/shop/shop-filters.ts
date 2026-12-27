// The shop's filter state. It lives in the URL, so links can be shared and the back button works.

export const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Discount" },
] as const;

export const ratingOptions = [4, 3] as const;

export const PRICE_STEP = 500;
export const PAGE_SIZE = 12;
// A product counts as a new arrival for this many days after it was added.
export const NEW_PRODUCT_DAYS = 30;

export type ShopSort = (typeof sortOptions)[number]["value"];
export type ShopRating = (typeof ratingOptions)[number];

export type ShopFilters = {
  q: string;
  categories: string[];
  // Room slugs (living-room, bedroom, ...): rooms have spaces and apostrophes in their names.
  rooms: string[];
  colors: string[];
  rating: ShopRating | null;
  minPrice: number | null;
  maxPrice: number | null;
  onSale: boolean;
  isNew: boolean;
  inStock: boolean;
  // null keeps the catalogue's own order ("Recommended").
  sort: ShopSort | null;
  page: number;
};

export const emptyFilters: ShopFilters = {
  q: "",
  categories: [],
  rooms: [],
  colors: [],
  rating: null,
  minPrice: null,
  maxPrice: null,
  onSale: false,
  isNew: false,
  inStock: false,
  sort: null,
  page: 1,
};

// What the data offers, used to build the filter UI and to validate the URL.
export type ShopFilterOptions = {
  categories: string[];
  rooms: { slug: string; name: string }[];
  // Colour families (Beige, Green, ...) with a swatch taken from one of their variants.
  colors: { family: string; hex: string }[];
  minPrice: number;
  maxPrice: number;
};

// How many products in the current result set each option would match, with the other filters
// applied but not its own group (so picking one category still shows the counts of the others).
export type FacetCounts = {
  categories: Record<string, number>;
  // Keyed by room slug.
  rooms: Record<string, number>;
  colors: Record<string, number>;
  rating: Record<ShopRating, number>;
  onSale: number;
  isNew: number;
  inStock: number;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const list = (value: string | string[] | undefined) => first(value).split(",").filter(Boolean);

// Number("") is 0, so a missing param must become NaN to fail the range checks.
const num = (value: string | string[] | undefined) => {
  const text = first(value);
  return text ? Number(text) : NaN;
};

const flag = (value: string | string[] | undefined) => first(value) === "1";

export function parseShopFilters(raw: RawSearchParams, options: ShopFilterOptions): ShopFilters {
  const rating = num(raw.rating);
  const minPrice = num(raw.min);
  const maxPrice = num(raw.max);
  const page = num(raw.page);
  const sort = sortOptions.find((option) => option.value === first(raw.sort));

  return {
    q: first(raw.q).trim(),
    categories: list(raw.category).filter((c) => options.categories.includes(c)),
    rooms: list(raw.room).filter((r) => options.rooms.some((room) => room.slug === r)),
    colors: list(raw.color).filter((c) => options.colors.some((color) => color.family === c)),
    rating: ratingOptions.find((r) => r === rating) ?? null,
    minPrice: minPrice > options.minPrice && minPrice <= options.maxPrice ? minPrice : null,
    maxPrice: maxPrice >= options.minPrice && maxPrice < options.maxPrice ? maxPrice : null,
    onSale: flag(raw.sale),
    isNew: flag(raw.new),
    inStock: flag(raw.stock),
    sort: sort?.value ?? null,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

export function toShopQuery(filters: ShopFilters) {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.categories.length) params.set("category", filters.categories.join(","));
  if (filters.rooms.length) params.set("room", filters.rooms.join(","));
  if (filters.colors.length) params.set("color", filters.colors.join(","));
  if (filters.rating) params.set("rating", String(filters.rating));
  if (filters.minPrice !== null) params.set("min", String(filters.minPrice));
  if (filters.maxPrice !== null) params.set("max", String(filters.maxPrice));
  if (filters.onSale) params.set("sale", "1");
  if (filters.isNew) params.set("new", "1");
  if (filters.inStock) params.set("stock", "1");
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));

  // URLSearchParams encodes the commas in lists; keep them readable.
  const query = params.toString().replaceAll("%2C", ",");
  return query ? `?${query}` : "";
}

// Any change to what is shown sends the user back to the first page.
export function withChanges(filters: ShopFilters, changes: Partial<ShopFilters>): ShopFilters {
  return { ...filters, page: 1, ...changes };
}

export function toggleValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}

export type ActiveFilterChip = {
  key: string;
  label: string;
  // Names what the chip removes, for screen readers.
  ariaLabel: string;
  // The change that removes everything this chip stands for.
  remove: Partial<ShopFilters>;
};

const offerFlags = [
  { key: "onSale", label: "On sale" },
  { key: "isNew", label: "New arrivals" },
  { key: "inStock", label: "In stock" },
] as const;

// "Table", "Table, Chair", then "Table +2" so a chip never grows with the selection.
function summarize(values: string[]) {
  return values.length <= 2 ? values.join(", ") : `${values[0]} +${values.length - 1}`;
}

// One chip per filter group, in the order the groups appear. Prices are formatted by the caller,
// since formatting lives in a component.
export function getActiveFilterChips(
  filters: ShopFilters,
  options: ShopFilterOptions,
  formatPrice: (price: number) => string,
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.q) {
    chips.push({
      key: "q",
      label: `Search: "${filters.q}"`,
      ariaLabel: `Remove search filter: ${filters.q}`,
      remove: { q: "" },
    });
  }

  if (filters.categories.length) {
    chips.push({
      key: "category",
      label: summarize(filters.categories),
      ariaLabel: `Remove Category filters: ${filters.categories.join(", ")}`,
      remove: { categories: [] },
    });
  }

  if (filters.rooms.length) {
    const names = filters.rooms.map(
      (slug) => options.rooms.find((room) => room.slug === slug)?.name ?? slug,
    );
    chips.push({
      key: "room",
      label: summarize(names),
      ariaLabel: `Remove Room filters: ${names.join(", ")}`,
      remove: { rooms: [] },
    });
  }

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const label =
      filters.minPrice === null
        ? `Under ${formatPrice(filters.maxPrice!)}`
        : filters.maxPrice === null
          ? `Over ${formatPrice(filters.minPrice)}`
          : `${formatPrice(filters.minPrice)} – ${formatPrice(filters.maxPrice)}`;
    chips.push({
      key: "price",
      label,
      ariaLabel: `Remove Price filter: ${label}`,
      remove: { minPrice: null, maxPrice: null },
    });
  }

  if (filters.rating) {
    const label = `${filters.rating}★ & up`;
    chips.push({
      key: "rating",
      label,
      ariaLabel: `Remove Rating filter: ${label}`,
      remove: { rating: null },
    });
  }

  if (filters.colors.length) {
    chips.push({
      key: "color",
      label: summarize(filters.colors),
      ariaLabel: `Remove Colour filters: ${filters.colors.join(", ")}`,
      remove: { colors: [] },
    });
  }

  const offers = offerFlags.filter(({ key }) => filters[key]).map(({ label }) => label);
  if (offers.length) {
    chips.push({
      key: "offers",
      label: summarize(offers),
      ariaLabel: `Remove Offers filters: ${offers.join(", ")}`,
      remove: { onSale: false, isNew: false, inStock: false },
    });
  }

  return chips;
}

// The number of selected values: each category, each room, each colour, each offer, plus price, rating and
// search when set.
export function countActiveFilters(filters: ShopFilters) {
  return (
    (filters.q ? 1 : 0) +
    filters.categories.length +
    filters.rooms.length +
    filters.colors.length +
    (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
    (filters.rating ? 1 : 0) +
    offerFlags.filter(({ key }) => filters[key]).length
  );
}

// Clears every filter but keeps the sort order.
export function clearedFilters(filters: ShopFilters): ShopFilters {
  return { ...emptyFilters, sort: filters.sort };
}

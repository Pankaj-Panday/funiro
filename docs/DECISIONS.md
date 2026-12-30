# Decisions

Each entry records what was decided, what else was considered, and why. Newest last.

## 1. Next.js App Router, Server Components by default

**Context:** the store started as a Vite single-page app with React Router.

**Decision:** port it to the Next.js App Router. Pages are Server Components, and `"use client"` is kept to the small interactive leaves: forms, the cart and wishlist buttons, and carousels.

**Alternatives:**

- Keep the Vite SPA and add a separate API server. That means two deployments, and product pages render in the browser, which is weaker for SEO and first load.
- Next.js Pages Router. It's stable but legacy, and it has no Server Components or Server Actions.

**Why:** product and shop pages arrive as HTML with their data already in place, forms can submit to Server Actions without hand-written API routes, and the whole app is one deployment. The trade-off is learning where the server/client boundary sits, and keeping browser-only state (the cart) out of server code.

## 2. Shop filters and sorting live in the URL

**Decision:** the shop's search, category, color, rating, price, sort, page size and view are search params. The server parses and validates them (`lib/shop/shop-filters.ts`) and renders the filtered list. The controls only update the URL.

**Alternatives:**

- React state or Context, as the Vite version did. The result can't be shared or bookmarked, and refreshing loses it.
- Fetching filtered results from the browser. It needs a loading state for every change and duplicates the server's work.

**Why:** a filtered view is a link you can share, the back button steps through filter changes, and the first render is already filtered. Invalid params fall back to defaults instead of breaking the page.

## 3. Product pages are statically generated

**Decision:** `app/product/[id]` uses `generateStaticParams` to build every product page at build time, with `generateMetadata` for titles and descriptions.

**Alternatives:** render on every request, or render in the browser.

**Why:** product pages are the most visited and change rarely, so serving prebuilt HTML is fastest and best for SEO. Once products move to the database, this becomes incremental regeneration, so edits appear without a full rebuild.

## 4. Zustand for the cart and wishlist

**Decision:** the cart and wishlist are Zustand stores, saved to `localStorage` with Zustand's `persist` middleware and synced across tabs through the `storage` event.

**Alternatives:**

- Context with `useReducer`, as the Vite version did. Every consumer re-renders on any change, and saving to storage is hand-written.
- A custom store on `useSyncExternalStore`. It was tried first, but it was more code to explain for the same result.
- Redux Toolkit. Too much setup for two small stores.

**Why:** components subscribe only to the state they read, so a wishlist change never re-renders the cart, and persistence is a few lines. The browser's copy is only for guests: prices and stock in it are display hints, and once orders go through the server, it will recalculate both.

## 5. React Hook Form with Zod for forms

**Decision:** checkout uses React Hook Form with a Zod schema (`lib/checkout/checkout-schema.ts`) through `zodResolver`.

**Alternatives:**

- Controlled inputs with hand-written validation. It re-renders on every keystroke, and the rules end up scattered.
- Formik. It re-renders the form on every change, and schema validation needs an adapter.
- Native HTML validation only. It can't express rules like Indian pincodes or mobile numbers, and the server can't reuse it.

**Why:** one schema defines the rules, the TypeScript type (`z.infer`) and the error messages, and the same schema validates the order on the server. Inputs stay uncontrolled, so typing doesn't re-render the form.

## 6. Tailwind CSS v4 and shadcn/ui on Base UI

**Decision:** replace the Vite app's CSS Modules with Tailwind v4. Design tokens (colors, type scale, spacing) are defined once in `app/globals.css`. Accessible primitives (select, sheet, tabs, radio group) come from shadcn/ui on Base UI.

**Alternatives:**

- Keep CSS Modules. Values were repeated per file, with no shared tokens.
- A full component library like MUI or Chakra. Its look is harder to make match the brand, and it adds weight.

**Why:** tokens live in one place, styles sit next to the markup, and shadcn copies the component source into the repo, so it can be changed freely. Buttons use a fixed set of variants, so hover and press behave the same everywhere.

## 7. Pre-commit hooks for fast feedback, CI as the gate

**Decision:** Husky runs lint-staged before every commit: ESLint (with `--fix`) and Prettier on the staged files only. GitHub Actions runs the full lint, format check, typecheck and build on every push.

**Alternatives:**

- CI only. Mistakes show up minutes later, after the push.
- Hooks only. They can be skipped (`--no-verify`) and only run on machines where `npm install` set them up, so they can't be the guarantee.
- Running the typecheck and build in the hook. Thorough, but every commit would take as long as a build.

**Why:** the hook catches cheap mistakes in seconds and fixes formatting automatically, and CI is the check nobody can skip. Slow checks stay in CI so committing stays fast.

## 8. Design direction: editorial refinement of the existing look

**Context:** the site was ported from a learning project. It worked, but read as generic: cool grey cards, uppercase product names, bright teal and coral badges, and nine font weights loaded.

**Decision:** keep the layout, the gold primary and Poppins for body text, and refine the rest towards a furniture catalogue:

- Fraunces, a serif, for headings and product names
- warm neutrals instead of cool greys
- earthy badge colors (terracotta and sage) that suit the gold
- taller product images (4:5), with no grey box behind the card text
- nearly square corners, and uppercase letter-spaced buttons
- slow, calm motion

**Alternatives:**

- A light polish: warm neutrals, rounder corners, Poppins only. Safe, but it still looks like a template.
- A softer, rounder look with a second brand color (forest green) and filled icons. Friendly, but further from the current site, and every radius changes.

**Why:** a serif and larger images are what most signal "premium furniture", and they change little else. The body text, gold and layout stay the same, so existing pages and new features all look like one site.

## 9. Shop layout: filter sidebar, navbar search and page numbers

**Context:** the shop's filters opened as a panel that pushed the products down, search sat inside that panel, and the page offered "show N per page" and a grid/list toggle.

**Decision:**

- A sticky filter sidebar on desktop and the same filters in a side drawer below 1024px. Filters are grouped and collapsible, show how many products each option would match, and apply as soon as they change.
- Search moves to the navbar, so it works from every page and lands on `/shop?q=…`. The shop shows the search term as a removable chip, next to the other active filters.
- Offset pagination with page numbers (`?page=`), 12 products per page. "Show N per page" and the list view are gone.

**Alternatives:**

- A drawer on every screen size. Keeps a four-column grid, but hides the filters on desktop, where there is room to show them.
- Search only on the shop page, or inside the filters. Harder to find, and the AI search planned later needs one entry point.
- Cursor pagination or "Load more". Cursors suit endless feeds; a catalogue needs page numbers, a total count and links that can be shared, and the catalogue is small enough that offsets cost nothing.

**Why:** this is how established furniture stores lay out a catalogue, and every part of the state stays in the URL, so links can be shared and the back button works.

## 10. Cart: a quick sheet plus a full page

**Context:** the cart was a table on its own page. Checking it meant leaving the shop, phones could only reach it through the menu, and nothing explained the free delivery rule.

**Decision:**

- The cart icon opens a sheet for quick edits from any page, and phones get that icon in the header. "View cart" leads to the full page, which is for a proper review before checkout.
- Both use the same row, totals and delivery note, so they can't drift apart.
- Adding a product opens the sheet instead of leaving the product page.
- Free delivery is shown as a sentence ("Add ₹941 more to get free delivery") over a bar that runs to a check mark, which ticks once the order qualifies.

**Alternatives:**

- A page only. Every quick check costs the shopper their place in the catalogue.
- A sheet only. It gets cramped with more than a few items, and the cart has no link of its own.
- A thin progress bar on its own. It read as decoration until you worked out what it measured.

**Why:** the two views answer different needs, and sharing the parts keeps the cost of having both low.

## 11. Checkout: one form, sections that fold away

**Context:** checkout was a single tall column of billing fields with the order summary below it on phones. Every empty field turned red at once on submit, and the summary showed no photos.

**Decision:**

- One form with three numbered sections: Contact, Delivery address, Payment. All three start open, and the shopper can fold or reopen any of them from its heading, the same way the product page details work. A folded section shows a one-line recap of what was entered.
- The order summary stays beside the form on desktop, with photos and the same totals and free delivery progress as the cart. On phones it folds into a bar at the top, and the total and "Place order" stay in a bar at the bottom.
- "Place order" is never disabled. If something is missing, every section with an error opens and the page scrolls to the first one.
- A field shows its error only after the shopper leaves it.

**Alternatives:**

- A "Continue" button per section that checks it and folds it away. Tidy, but it adds a click per section and locks the shopper into an order.
- A step-by-step flow across separate screens. More clicks and more page changes for a three-part form.
- A split screen with a full-height order panel. Striking, but it squeezes the form on laptop screens.

**Why:** the whole form is visible and can be filled in any order with no extra clicks, while folding still lets the shopper shorten a long page on a phone.

## 12. Database access: Drizzle ORM on Postgres

**Context:** the catalog moves from a TypeScript file to Postgres. Two later features lean on the database: filter counts in the shop, grouped over product attributes stored as JSON, and AI search, which stores embeddings with pgvector.

**Decision:** Drizzle ORM (the stable 0.x line) with Drizzle Kit for migrations. The existing Prisma setup, which pointed at MongoDB and held a single placeholder model, is removed.

**Alternatives:**

- Prisma 7. Familiar and mature, but pgvector columns are `Unsupported`, so every embedding query would be raw SQL, and grouping counts over JSON fields also needs raw SQL.
- Prisma 8. Has a pgvector extension, but it is still a release candidate that may change before 8.0.

**Why:** Drizzle has a native `vector` column, similarity helpers and HNSW indexes, and its SQL-shaped queries handle the facet counts without raw SQL. Both of the project's headline features stay typed.

## 13. Category details: a JSONB column checked against a definitions table

**Context:** each category has its own details (seats and recliner for sofas, size and storage for beds, shape for dining tables). The shop filters by them and shows a count next to every option.

**Decision:**

- Each product keeps its category details in one `details` JSONB column.
- A definitions table lists, per category, each detail's key, label, type (number, yes/no, list) and whether it appears as a filter. The filter sidebar is built from it.
- A GIN index on `details` keeps filtering fast.
- Zod checks each product's details against its category's definitions when seeding and when an admin saves a product, because Postgres does not check what is inside the JSON.

**Alternatives:**

- An attribute table with one row per product detail (EAV). The database can enforce the keys, but every value shares one column type, and each extra active filter needs one more match across rows for the same product.
- A column per detail on the products table. Mostly empty columns, and a table change for every new category.

**Why:** one row holds the whole product, several filters at once are conditions on that one row, and facet counts are a single grouped query. The checks the database gives up are done in code against the definitions.

## 14. Catalog size and product photos

**Context:** the seed catalog needs several photos per product, all of the same piece from different angles, in one consistent style. Free stock photo sites rarely have a matching series for each product, and the current photos are hotlinked from one.

**Decision:**

- 50 products across six categories (sofas, chairs, beds, dining, storage, tables), down from the 150 to 200 first planned. That is enough for filters, counts and pagination to show, and keeps the content manageable.
- Each product gets four generated photos: three studio shots on one shared backdrop (three-quarter, front, detail) and one room scene. All come from one prompt template with only the product lines changed, so the style stays consistent.
- The photos are converted to WebP and stored in Vercel Blob, not in the repository and not hotlinked.
- Photos belong to a colour, not only to a product. The four photos show the first colour; each other colour gets its own main photo, generated later by editing the first one. A colour without its photo yet stays on sale and shows a placeholder, the same one used for products still waiting for photos, so the site never shows a photo in the wrong colour.

**Alternatives:**

- Free stock photos (Pexels). Real photos, but too few series show one product from several angles, and every photographer's style differs.
- Mixing stock and generated photos. Two visible styles in one catalog.

**Why:** a consistent catalog where every photo shows the product it belongs to matters more than photo realism. The README will say the photos are generated.

## 15. Authentication: Better Auth

**Context:** M5 needs sign-up and login with email and password and with Google, `user` and `admin` roles, and checks on the server for the account, orders, checkout and admin pages.

**Decision:** Better Auth (stable 1.x) with its Drizzle adapter, so its tables live in the same schema and migrations as the catalog. Email and password and Google are built in; the admin plugin adds the role column and user management. Sessions are stored in the database. `proxy.ts` sends logged-out visitors to the login page, and every protected page and server action checks the session again on the server, because the proxy only guards navigation.

**Alternatives:**

- Auth.js v5. Still a beta (`next-auth@latest` installs v4), and in maintenance mode since its team joined Better Auth. Email and password need a credentials provider with our own sign-up and hashing, which its docs discourage, and it forces token sessions, so a logout or a ban only takes effect when the token expires. Roles need custom JWT and session callbacks.
- A hosted service (Clerk). Least code, but the users live outside our database, and writing the auth flow is part of what this project is meant to show.

**Why:** a stable, maintained library that covers all three requirements without custom security code, with users and sessions in our own Postgres, where orders and carts will reference them.

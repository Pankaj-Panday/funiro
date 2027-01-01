// The database tables. Column names are written in camelCase here and stored in snake_case
// (see `casing` in db/index.ts and drizzle.config.ts).

import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  serial,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { type AttributeValue, colorFamilies } from "./seed/content/types";

export const attributeTypeEnum = pgEnum("attribute_type", ["number", "boolean", "option"]);
export const colorFamilyEnum = pgEnum("color_family", colorFamilies);

export const categories = pgTable("categories", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  position: integer().notNull(),
});

export const rooms = pgTable("rooms", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  position: integer().notNull(),
});

// The rulebook for products.details: which keys a category's products have and how to filter them.
export const attributeDefinitions = pgTable(
  "attribute_definitions",
  {
    id: serial().primaryKey(),
    categoryId: integer()
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    key: text().notNull(),
    label: text().notNull(),
    type: attributeTypeEnum().notNull(),
    unit: text(),
    // Only for type "option".
    options: text().array(),
    filterable: boolean().notNull(),
    position: integer().notNull(),
  },
  (t) => [unique().on(t.categoryId, t.key)],
);

export const products = pgTable(
  "products",
  {
    id: serial().primaryKey(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    categoryId: integer()
      .notNull()
      .references(() => categories.id),
    shortDescription: text().notNull(),
    description: text().array().notNull(),
    dimensions: jsonb()
      .$type<{ widthCm: number; depthCm: number; heightCm: number; seatHeightCm?: number }>()
      .notNull(),
    weightKg: real().notNull(),
    materials: text().array().notNull(),
    care: text().array().notNull(),
    assembly: text().notNull(),
    warrantyMonths: integer().notNull(),
    // Working days until the piece leaves the warehouse; ready stock.
    dispatchDays: integer().notNull(),
    // Category-specific details, keyed by attribute_definitions.key and checked in code against it.
    details: jsonb().$type<Record<string, AttributeValue>>().notNull().default({}),
    featured: boolean().notNull().default(false),
    // Kept in step with the reviews table by the seed (and later by review writes).
    ratingAverage: real().notNull().default(0),
    reviewCount: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.categoryId), index("products_details_gin").using("gin", t.details)],
);

export const productRooms = pgTable(
  "product_rooms",
  {
    productId: integer()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    roomId: integer()
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    // The room shown in the product's room photo.
    isPrimary: boolean().notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.productId, t.roomId] }), index().on(t.roomId)],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: serial().primaryKey(),
    productId: integer()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text().notNull().unique(),
    color: text().notNull(),
    colorHex: text().notNull(),
    colorFamily: colorFamilyEnum().notNull(),
    size: text(),
    // Whole rupees.
    price: integer().notNull(),
    compareAtPrice: integer(),
    stock: integer().notNull(),
    // The first variant is the one in the main photos.
    position: integer().notNull(),
  },
  (t) => [index().on(t.productId), index().on(t.colorFamily)],
);

// Photos belong to a colour, not a variant: sizes of one colour share them. A colour with no rows
// here shows the placeholder.
export const productImages = pgTable(
  "product_images",
  {
    id: serial().primaryKey(),
    productId: integer()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    color: text().notNull(),
    position: integer().notNull(),
    url: text().notNull(),
    alt: text().notNull(),
    width: integer().notNull(),
    height: integer().notNull(),
    // A tiny blurred copy as a data URL, shown instantly while the photo loads.
    blurDataUrl: text(),
  },
  (t) => [unique().on(t.productId, t.color, t.position)],
);

export const reviews = pgTable(
  "reviews",
  {
    id: serial().primaryKey(),
    productId: integer()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    rating: smallint().notNull(),
    title: text().notNull(),
    body: text().notNull(),
    author: text().notNull(),
    city: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.productId)],
);

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial().primaryKey(),
  email: text().notNull().unique(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

// Messages from the contact form, checked against contactSchema before they are saved.
export const contactMessages = pgTable("contact_messages", {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  // Empty when the sender leaves it blank.
  subject: text().notNull(),
  message: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

// Better Auth's tables (lib/auth/auth.ts). Its ids are strings it generates itself, and the field
// names must stay as it expects them. The last four on users come from its admin plugin.
export const users = pgTable("users", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  role: text().default("user"),
  banned: boolean().default(false),
  banReason: text(),
  banExpires: timestamp({ withTimezone: true }),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text().notNull().unique(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    // Set while an admin is signed in as this user.
    impersonatedBy: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index().on(t.userId)],
);

// One row per way of signing in. For email and password, the hash is in `password`.
export const accounts = pgTable(
  "accounts",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: text().notNull(),
    providerId: text().notNull(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index().on(t.userId)],
);

// Short-lived values such as password reset tokens.
export const verifications = pgTable(
  "verifications",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index().on(t.identifier)],
);

// Logged-in users' carts; a guest's cart stays in the browser. Price and stock are left out on
// purpose: they are read from the variant each time, so a cart never holds an old price.
export const cartItems = pgTable(
  "cart_items",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    variantId: integer()
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
    quantity: integer().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // One row per variant, so adding the same one again raises its quantity.
    primaryKey({ columns: [t.userId, t.variantId] }),
    index().on(t.variantId),
    check("cart_items_quantity_positive", sql`${t.quantity} > 0`),
  ],
);

// Guest carts already added to an account at login. Merging adds quantities, so a retry or a second
// tab sending the same cart again would double them.
export const mergedGuestCarts = pgTable("merged_guest_carts", {
  // Made by the browser, so a retry carries the same id.
  id: uuid().primaryKey(),
  userId: text()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  mergedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

// A wishlist saves the product, not one colour or size of it.
export const wishlistItems = pgTable(
  "wishlist_items",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: integer()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] }), index().on(t.productId)],
);

// Relations for db.query (the relational API). TypeScript only: they add no columns or migrations.

export const categoriesRelations = relations(categories, ({ many }) => ({
  attributeDefinitions: many(attributeDefinitions),
  products: many(products),
}));

export const roomsRelations = relations(rooms, ({ many }) => ({
  productRooms: many(productRooms),
}));

export const attributeDefinitionsRelations = relations(attributeDefinitions, ({ one }) => ({
  category: one(categories, {
    fields: [attributeDefinitions.categoryId],
    references: [categories.id],
  }),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  variants: many(productVariants),
  images: many(productImages),
  productRooms: many(productRooms),
}));

export const productRoomsRelations = relations(productRooms, ({ one }) => ({
  product: one(products, { fields: [productRooms.productId], references: [products.id] }),
  room: one(rooms, { fields: [productRooms.roomId], references: [rooms.id] }),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  cartItems: many(cartItems),
  wishlistItems: many(wishlistItems),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  user: one(users, { fields: [cartItems.userId], references: [users.id] }),
  variant: one(productVariants, {
    fields: [cartItems.variantId],
    references: [productVariants.id],
  }),
}));

export const wishlistItemsRelations = relations(wishlistItems, ({ one }) => ({
  user: one(users, { fields: [wishlistItems.userId], references: [users.id] }),
  product: one(products, { fields: [wishlistItems.productId], references: [products.id] }),
}));

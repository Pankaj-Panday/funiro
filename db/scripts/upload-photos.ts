// Uploads product photos to Vercel Blob and records them in product_images.
//   npm run db:photos -- <folder> [--dry-run] [--only <slug>]
// The folder holds PNGs named `<product-slug>-<n>.png`, n = 1..4. Every photo shows the product's
// first variant colour. Safe to run again: photos that already have a row are never re-uploaded,
// since each upload counts against the Blob plan's monthly operations.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { put } from "@vercel/blob";
import { asc } from "drizzle-orm";
import sharp from "sharp";

import { db } from "../index";
import { productImages, products, productVariants } from "../schema";
import { blurDataUrl } from "./blur-data-url";

const views = ["three-quarter view", "front view", "detail", "in a room"] as const;
const maxWidth = 1600;
const concurrency = 4;

type Job = {
  file: string;
  slug: string;
  n: number;
  productId: number;
  productName: string;
  color: string;
  pathname: string;
};

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    "dry-run": { type: "boolean", default: false },
    only: { type: "string" },
  },
});

const folder = positionals[0];
const dryRun = values["dry-run"];
if (!folder) {
  console.error("Usage: npm run db:photos -- <folder> [--dry-run] [--only <slug>]");
  process.exit(1);
}

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!dryRun && !token) {
  console.error(
    "BLOB_READ_WRITE_TOKEN is not set. Add it to .env (Vercel → Storage → your Blob store).",
  );
  process.exit(1);
}

const toSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatMb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

async function main() {
  const productRows = await db
    .select({ id: products.id, slug: products.slug, name: products.name })
    .from(products);
  const variantRows = await db
    .select({ productId: productVariants.productId, color: productVariants.color })
    .from(productVariants)
    .orderBy(asc(productVariants.productId), asc(productVariants.position));
  const imageRows = await db
    .select({
      productId: productImages.productId,
      color: productImages.color,
      position: productImages.position,
    })
    .from(productImages);

  const productBySlug = new Map(productRows.map((p) => [p.slug, p]));
  const firstColor = new Map<number, string>();
  for (const v of variantRows)
    if (!firstColor.has(v.productId)) firstColor.set(v.productId, v.color);
  const existing = new Set(imageRows.map((i) => `${i.productId}|${i.color}|${i.position}`));

  const files = (await readdir(folder)).filter((f) => f.toLowerCase().endsWith(".png")).sort();
  const jobs: Job[] = [];
  let skipped = 0;

  for (const file of files) {
    const match = /^(.+)-(\d+)\.png$/i.exec(file);
    if (!match) {
      console.warn(`skip  ${file}: name is not <slug>-<n>.png`);
      skipped++;
      continue;
    }
    const [, slug, nText] = match;
    if (values.only && slug !== values.only) continue;
    const n = Number(nText);
    if (n < 1 || n > views.length) {
      console.warn(`skip  ${file}: n must be 1..${views.length}`);
      skipped++;
      continue;
    }
    const product = productBySlug.get(slug);
    if (!product) {
      console.warn(`skip  ${file}: no product with slug "${slug}"`);
      skipped++;
      continue;
    }
    const color = firstColor.get(product.id);
    if (!color) {
      console.warn(`skip  ${file}: "${slug}" has no variants`);
      skipped++;
      continue;
    }
    if (existing.has(`${product.id}|${color}|${n - 1}`)) {
      console.log(`have  ${file}: already uploaded`);
      skipped++;
      continue;
    }
    jobs.push({
      file,
      slug,
      n,
      productId: product.id,
      productName: product.name,
      color,
      pathname: `products/${slug}/${toSlug(color)}-${n}.webp`,
    });
  }

  if (dryRun) {
    for (const job of jobs) console.log(`plan  ${job.file} → ${job.pathname} (${job.color})`);
    console.log(`\nDry run: ${jobs.length} to upload, ${skipped} skipped.`);
    return;
  }

  let uploaded = 0;
  let failed = 0;
  let totalBytes = 0;

  async function run(job: Job) {
    try {
      const { data, info } = await sharp(await readFile(path.join(folder, job.file)))
        .rotate()
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });

      const blur = await blurDataUrl(data);

      const blob = await put(job.pathname, data, {
        access: "public",
        contentType: "image/webp",
        addRandomSuffix: false,
        allowOverwrite: true,
        token,
      });

      await db.insert(productImages).values({
        productId: job.productId,
        color: job.color,
        position: job.n - 1,
        url: blob.url,
        alt: `${job.productName} in ${job.color}, ${views[job.n - 1]}`,
        width: info.width,
        height: info.height,
        blurDataUrl: blur,
      });

      uploaded++;
      totalBytes += info.size;
      console.log(
        `done  [${uploaded + failed}/${jobs.length}] ${job.pathname} (${formatMb(info.size)})`,
      );
    } catch (error) {
      failed++;
      console.error(`fail  ${job.file}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // A small pool of workers pulling from one queue.
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) await run(job);
    }),
  );

  console.log(
    `\nUploaded ${uploaded}, skipped ${skipped}, failed ${failed}. WebP total ${formatMb(totalBytes)}.`,
  );
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

// Fills product_images.blur_data_url for photos uploaded before the column existed.
//   npm run db:blur -- [--dry-run]
// Safe to run again: only rows without a blur are picked up.

import { parseArgs } from "node:util";

import { eq, isNull } from "drizzle-orm";

import { db } from "../index";
import { productImages } from "../schema";
import { blurDataUrl } from "./blur-data-url";

const concurrency = 4;

type Job = { id: number; url: string };

const { values } = parseArgs({
  options: { "dry-run": { type: "boolean", default: false } },
});

const dryRun = values["dry-run"];

async function download(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`download failed with status ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function main() {
  const jobs: Job[] = await db
    .select({ id: productImages.id, url: productImages.url })
    .from(productImages)
    .where(isNull(productImages.blurDataUrl));

  if (dryRun) {
    console.log(`Dry run: ${jobs.length} photos need a blur.`);
    return;
  }

  let done = 0;
  let failed = 0;

  async function run(job: Job) {
    try {
      const blur = await blurDataUrl(await download(job.url));
      await db.update(productImages).set({ blurDataUrl: blur }).where(eq(productImages.id, job.id));

      done++;
      console.log(`done  [${done + failed}/${jobs.length}] ${job.url}`);
    } catch (error) {
      failed++;
      console.error(`fail  ${job.url}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // A small pool of workers pulling from one queue.
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) await run(job);
    }),
  );

  console.log(`\nFilled ${done}, failed ${failed}.`);
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

/**
 * Seeds the Sanity DEV dataset with confirmed facts + TBC placeholders (SPEC §9.5).
 * Usage: pnpm seed   (reads .env.local). Refuses to touch the production dataset.
 */
import { createClient } from "next-sanity";
import { seedDocuments } from "../src/sanity/seed-data";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;

function fail(message: string): never {
  console.error(`seed: ${message}`);
  process.exit(1);
}

if (!projectId || !dataset)
  fail(
    "set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET in .env.local",
  );
if (dataset === "production")
  fail('refusing to seed the "production" dataset. Use a dev dataset.');
if (!token) fail("set SANITY_API_WRITE_TOKEN (Editor token) in .env.local");

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-01",
  useCdn: false,
});

async function main() {
  // createIfNotExists: re-running the seed never overwrites edits made in the Studio.
  const transaction = seedDocuments.reduce(
    (tx, doc) => tx.createIfNotExists(doc),
    client.transaction(),
  );
  const result = await transaction.commit();
  console.log(
    `seed: ${result.results.length} documents ensured in "${dataset}".`,
  );
}

main().catch((error: unknown) =>
  fail(error instanceof Error ? error.message : String(error)),
);

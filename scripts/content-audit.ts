/**
 * Lists every CMS field still marked "TBC:" and every impact stat without a number.
 * Usage: pnpm content:audit   (reads .env.local). Exits 1 when placeholders remain, so
 * it can gate a production launch. Without a Sanity project it audits the seed data.
 */
import { createClient } from "next-sanity";
import { auditDocuments } from "../src/lib/sanity/audit";
import { auditQuery } from "../src/lib/sanity/queries";
import { seedDocuments } from "../src/sanity/seed-data";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

async function main() {
  let source = `Sanity dataset "${dataset}"`;
  let documents = seedDocuments;
  if (projectId) {
    const client = createClient({
      projectId,
      dataset,
      apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-01",
      useCdn: false,
      token: process.env.SANITY_API_READ_TOKEN,
    });
    documents = await client.fetch(auditQuery);
  } else {
    source = "local seed data (Sanity is not configured)";
  }

  const findings = auditDocuments(documents);
  console.log(
    `Content audit — ${source}: ${documents.length} documents, ${findings.length} placeholders\n`,
  );
  if (findings.length > 0) {
    console.table(
      findings.map(({ document, field, issue, value }) => ({
        document,
        field,
        issue,
        value,
      })),
    );
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(
    `content:audit: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(2);
});

/**
 * Sanity connection settings. These are public identifiers, not secrets. Until the
 * project exists they are empty and the site falls back gracefully (no CMS content).
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
/** Pinned API version (SPEC §20). Change deliberately, never to "latest". */
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-01";
export const isSanityConfigured = /^[a-z0-9]+$/.test(projectId);

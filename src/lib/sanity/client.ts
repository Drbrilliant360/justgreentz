import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";

/** Read-only client for published content. Queries go through `sanityFetch`. */
export const client = createClient({
  // A syntactically valid placeholder keeps module evaluation safe before the project exists;
  // `sanityFetch` never sends a request in that case.
  projectId: projectId || "unconfigured",
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
});

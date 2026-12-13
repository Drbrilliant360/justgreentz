import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";
import { dataset, projectId } from "@/sanity/env";

const builder = createImageUrlBuilder({
  projectId: projectId || "unconfigured",
  dataset,
});

/** URL builder for Sanity images; always request modern formats. */
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}

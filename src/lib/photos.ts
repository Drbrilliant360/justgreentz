import { getTranslations } from "next-intl/server";
import {
  photos,
  programPhotos,
  type Photo,
  type PhotoKey,
} from "@/lib/constants/photos";

/** Resolves a local photo with its translated alt text for the current locale. */
export async function getPhotos() {
  const t = await getTranslations("Photos");
  return (key: PhotoKey): Photo => ({ ...photos[key], alt: t(key) });
}

/** Program slug → photo, for program cards and detail pages. */
export async function getProgramPhotos() {
  const photo = await getPhotos();
  const entries = Object.entries(programPhotos).flatMap(([slug, key]) =>
    key ? [[slug, photo(key)] as const] : [],
  );
  return Object.fromEntries(entries) as Partial<Record<string, Photo>>;
}

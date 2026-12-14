import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import sw from "../../messages/sw.json";
import {
  blueCommunityPhoto,
  ctaBandPhotos,
  naturePhotos,
  plainHeroPhotos,
  storyFallbackPhotos,
} from "@/lib/constants/nature-photos";
import {
  galleryPhotos,
  pageHeroPhotos,
  photos,
  programPhotos,
} from "@/lib/constants/photos";

// Vitest runs from the repo root; jsdom makes import.meta.url non-file.
const publicDir = join(process.cwd(), "public");

describe("local JGTZ photos", () => {
  it("has alt text in English and Kiswahili for every photo", () => {
    for (const key of Object.keys(photos)) {
      expect(en.Photos).toHaveProperty(key);
      expect(sw.Photos).toHaveProperty(key);
    }
  });

  it("points every photo at a file in /public", () => {
    for (const photo of Object.values(photos)) {
      expect(existsSync(publicDir + photo.src), photo.src).toBe(true);
    }
  });

  it("only uses registered photos for programs, gallery and page heroes", () => {
    const used = [
      ...galleryPhotos,
      ...Object.values(pageHeroPhotos),
      ...Object.values(programPhotos),
    ];
    for (const key of used) {
      expect(photos).toHaveProperty(key ?? "");
    }
  });
});

describe("credited landscape photos", () => {
  it("has a caption in English and Kiswahili for every photo", () => {
    for (const key of Object.keys(naturePhotos)) {
      expect(en.Nature).toHaveProperty(key);
      expect(sw.Nature).toHaveProperty(key);
    }
  });

  it("points every photo at a file in /public", () => {
    for (const photo of Object.values(naturePhotos)) {
      expect(existsSync(publicDir + photo.src), photo.src).toBe(true);
    }
  });

  it("carries the author, licence and source its licence requires", () => {
    for (const photo of Object.values(naturePhotos)) {
      expect(photo.credit.author).not.toBe("");
      expect(photo.credit.license).toMatch(/^CC BY/);
      expect(photo.credit.licenseUrl).toMatch(
        /^https:\/\/creativecommons\.org\/licenses\//,
      );
      expect(photo.credit.sourceUrl).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
      );
    }
  });

  it("only uses registered photos for bands, heroes and story cards", () => {
    const used = [
      blueCommunityPhoto,
      ...storyFallbackPhotos,
      ...Object.values(ctaBandPhotos),
      ...Object.values(plainHeroPhotos),
    ];
    for (const key of used) {
      expect(naturePhotos).toHaveProperty(key);
    }
  });
});

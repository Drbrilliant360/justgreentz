import type { PhotoSource } from "./photos";

/**
 * Tanzanian landscapes from Wikimedia Commons, used only where there is no JGTZ photo:
 * behind closing bands and plain page heroes, and on story cards with no CMS photo.
 * Their licences require a credit, which /credits renders from this list. Captions
 * live in messages (`Nature.<key>`).
 */
export type NaturePhoto = PhotoSource & {
  credit: {
    author: string;
    license: string;
    licenseUrl: string;
    sourceUrl: string;
  };
};

export const naturePhotos = {
  kilimanjaro: {
    src: "/images/nature/kilimanjaro.jpg",
    width: 1920,
    height: 1280,
    blurDataURL:
      "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADwAQCdASoMAAgAA4BaJQBOgCKV961yw5AA/tYi+8jLBhjv5bQ/guoTU13aBRItUyijpVeOeb1DiX407BAAAA==",
    credit: {
      author: "Diego Delso",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Kilimanjaro,_Tanzania,_2024-05-22,_DD_109.jpg",
    },
  },
  ngorongoroCraterLake: {
    src: "/images/nature/ngorongoro-crater-lake.jpg",
    width: 1920,
    height: 1280,
    blurDataURL:
      "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADQAQCdASoMAAgAA4BaJZgCdADb8dTQAAD+kb5RI9VRZiJD1LD1eax/QXCm46YLQQwH00xwkm8sEc3RFjG8fAAA",
    credit: {
      author: "Diego Delso",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Paisaje_en_la_zona_de_conservaci%C3%B3n_de_Ngorongoro,_Tanzania,_2024-05-27,_DD_56.jpg",
    },
  },
  maraRiverDawn: {
    src: "/images/nature/mara-river-dawn.jpg",
    width: 1920,
    height: 1281,
    blurDataURL:
      "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADwAQCdASoMAAgAA4BaJZACdAEOzVwhkwAA/f0+eWTq49dCkNNRaRN5UhFtCGo0cPmZeXjgAWHIbMVlH8eAAA==",
    credit: {
      author: "Timothy A. Gonsalves",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Mara_River_Sunrise_Aerial_View_Serengeti_Nov26_A7R_07185.jpg",
    },
  },
  tarangireBaobab: {
    src: "/images/nature/tarangire-baobab.jpg",
    width: 1920,
    height: 1358,
    blurDataURL:
      "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoMAAgAA4BaJYgC7AEOfwN0qwAA/vKFOAO4YdZoE+gagi6H3oKtux9SqRGVI5LY/aCrcaK2H++ZHTjKFJ5jnUAA",
    credit: {
      author: "Diego Delso",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Baobab_(Adansonia_digitata),_parque_nacional_de_Tarangire,_Tanzania,_2024-05-24,_DD_78.jpg",
    },
  },
  serengetiAcacia: {
    src: "/images/nature/serengeti-acacia.jpg",
    width: 1920,
    height: 1280,
    blurDataURL:
      "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAAAQAgCdASoMAAgAA4BaJagC7AEWzGhY8CAAAP7x3eyQYNU6oPOPehYTh9s33OoOih/lTUxFS6KIpH33Dhmw0f4UhB7/xN2qQAA=",
    credit: {
      author: "Timothy A. Gonsalves",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Acacia_Tree_Savanna_Serengeti_Nov26_A7CR_16374.jpg",
    },
  },
  jozaniFernForest: {
    src: "/images/nature/jozani-fern-forest.jpg",
    width: 1920,
    height: 1281,
    blurDataURL:
      "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADQAQCdASoMAAgAA4BaJQBOgCEqH7pgAADNx3QWfh/PR72OHPGJLKUAhprM2QGXzmyhS2x6ijq5wAAA",
    credit: {
      author: "Timothy A. Gonsalves",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Ferns_Mahogany_Jozani_Zanzibar_Oct26_A7R_06878.jpg",
    },
  },
  zanzibarMangroveCreek: {
    src: "/images/nature/zanzibar-mangrove-creek.jpg",
    width: 1920,
    height: 1280,
    blurDataURL:
      "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoMAAgAA4BaJZACw7DdL0gZcAAA++k52+fggtg1A8jH29HA2+TSVHY3GhnAQX3BJafwAAAA",
    credit: {
      author: "DjordjeMarkovic",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:%C5%A0uma_mangrova,_Zanzibar.jpg",
    },
  },
  kizimkaziPalmBeach: {
    src: "/images/nature/kizimkazi-palm-beach.jpg",
    width: 1920,
    height: 1080,
    blurDataURL:
      "data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAACwAQCdASoMAAcAA4BaJQBOgCHEhA2AAP5bb7SFeb+/W2emKH0Sf2W/jAu91SVJpldiqXxdsLjLLZFOcAA=",
    credit: {
      author: "Timothy A. Gonsalves",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Beach_Coconut_Kizimkazi_Zanzibar_Nov26_A7CR_17906.jpg",
    },
  },
  usambaraClouds: {
    src: "/images/nature/usambara-clouds.jpg",
    width: 1920,
    height: 1277,
    blurDataURL:
      "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADQAQCdASoMAAgAA4BaJQBOgCFjEyZOgAD+6vIjHxehIVsjhJrRai/FT6mWimQQ2XKPvrKR/oTMIRc6jNIAAA==",
    credit: {
      author: "Joachim Huber",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Usambara_Mountains,_Tanzania_(2393658204).jpg",
    },
  },
} as const satisfies Record<string, NaturePhoto>;

export type NaturePhotoKey = keyof typeof naturePhotos;

/** Backdrop for the closing call-to-action band on each inner page. */
export const ctaBandPhotos = {
  about: "kilimanjaro",
  ourWork: "ngorongoroCraterLake",
  program: "serengetiAcacia",
  impact: "tarangireBaobab",
} as const satisfies Record<string, NaturePhotoKey>;

/** Hero backdrop for pages that have no JGTZ photo of their own. */
export const plainHeroPhotos = {
  legal: "usambaraClouds",
  newsletter: "jozaniFernForest",
  credits: "kizimkaziPalmBeach",
} as const satisfies Record<string, NaturePhotoKey>;

/** Water behind the Blue Community band. */
export const blueCommunityPhoto: NaturePhotoKey = "maraRiverDawn";

/** Rotated across story cards whose post has no photo yet. */
export const storyFallbackPhotos: readonly NaturePhotoKey[] = [
  "zanzibarMangroveCreek",
  "ngorongoroCraterLake",
  "tarangireBaobab",
  "kizimkaziPalmBeach",
  "serengetiAcacia",
  "jozaniFernForest",
];

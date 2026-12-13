/**
 * JGTZ's own photos, taken from the @justgreentz Instagram account and stored in
 * /public/images/photos. They stand in wherever the CMS has no photo yet: a photo
 * uploaded in Sanity always wins. Alt text lives in messages (`Photos.<key>`).
 */
export type PhotoSource = {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
};

/** A photo ready to render: its source plus translated alt text. */
export type Photo = PhotoSource & { alt: string };

export const photos = {
  cleanupCrew: {
    src: "/images/photos/cleanup-crew-mabibo.jpg",
    width: 1080,
    height: 720,
    blurDataURL:
      "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAQCdASoMAAgAA4BaJYgCdADdYynJ0GAA9jzhgSkwMpmb6sqHXtosVS2hIq3FL4vFPSLIYJVr7XnZD1WoFA7wxfTCaRi5CZ3ya/++pDQAAA==",
  },
  beachCleanup: {
    src: "/images/photos/beach-cleanup.jpg",
    width: 831,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoMAAkAA4BaJZQCdH8AFcNp9esAAP11d2+kqUNvXbbAcuTDTkKZBQn1qUUEBDzFoQGeeqsF/NtNfJE3Tk+BUAAA",
  },
  treePlanting: {
    src: "/images/photos/tree-planting.jpg",
    width: 925,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADQAQCdASoMAAgAA4BaJQBOgB6MsKfDAAD+aHeb6PRozxqwAykXe+Yq1sF9M/2DzVWjUiAD9XVTaND9Sa/0+nCMUUBMJIIOQAA=",
  },
  teamGathering: {
    src: "/images/photos/team-repower-350.jpg",
    width: 932,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAACwAQCdASoMAAgAA4BaJZACdADze7UQAP2aHnzohYSZT2o8IprO54J31EB/txeAk3rVjGxiEcEtct/i+jUs6mFucCl7FVQBuf9NjpvYdSHRIRjJXcgAAA==",
  },
  marketCleanup: {
    src: "/images/photos/market-cleanup.jpg",
    width: 925,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADQAQCdASoMAAgAA4BaJaACdAEOO9OZAAD9465h/2aN0W/Fy6dEor7cut9/exOeWY+gAro/ZcbBmXfkKXep5AyUgh0EI/U2gJn8pAchy1HFdXAAAAA=",
  },
  wasteBins: {
    src: "/images/photos/mabibo-safi-bins.jpg",
    width: 929,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAAAwAgCdASoMAAgAA4BaJbACdH8AF8hlLTSF4AD+13G/MkxmROhwNEBtwPueF+xznZhuPDCn6+JzaIqAkW1EnaDAbiZhtc/FU+e5fe3sklGyf07zzy6kyLelyAAAAA==",
  },
  oceanBootcamp: {
    src: "/images/photos/ocean-bootcamp.jpg",
    width: 780,
    height: 520,
    blurDataURL:
      "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAADwAQCdASoMAAgAA4BaJbACdADbMC2wHAAA/XV+W/OY0eY2F870nRgXyRrINYvSw2kFR/1ltL47+bdMzTrM/J1vi09EZCZtWzQts0YeQngekAAA",
  },
  energyExchange: {
    src: "/images/photos/renewable-energy-exchange.jpg",
    width: 759,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADQAQCdASoMAAoAA4BaJagCdAEDbC+BAADLSzSckyn6lHG+pbnMaGgzwmUObFcgEupdN59gX/A8N91zoHhFFEy3XPy2qCHa3nR+L3Gdk4VIq08gAAA=",
  },
  youngWomen: {
    src: "/images/photos/young-women-climate.jpg",
    width: 755,
    height: 483,
    blurDataURL:
      "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAQCdASoMAAgAA4BaJaACdADdi/0UIADiBBN/25CU4MRaLlJPZSVMT9SgsGTftIqDLXDtp8NXLPJyniZVziibcmNWNth7zEbNCKLiAAA=",
  },
  seedlings: {
    src: "/images/photos/seedlings-team.jpg",
    width: 462,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoJAAwAA4BaJZgCdAEU+dwi00wAAP7y0CCzirCXas6AhX3TcytCmUBgo7CsHqRPHn3g4Dbv6h11wirg+5NclWAA",
  },
  communitySession: {
    src: "/images/photos/community-session.jpg",
    width: 768,
    height: 578,
    blurDataURL:
      "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAAAQAgCdASoMAAkAA4BaJagCdADdr1dDhLUAAP7WGio6sqPNfRdA8nOCJWRiO5d208W06S0Iw9O1jAfVu7HgfDMkS57RiwPGpOZ4tAWQOMhO/HMRAAA=",
  },
  celebration: {
    src: "/images/photos/climate-hub-celebration.jpg",
    width: 617,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAAAQAgCdASoMAAwAA4BaJQBOgCHhBd9DRbFAAP7zmtESgd1OS62sD1pYzh+vqx4dDTXNYHiOzpf+cdZ8gL2dBxBROgiuZ5FNQum+DcnKEawAAA==",
  },
  sdgPartners: {
    src: "/images/photos/sdg-partners.jpg",
    width: 925,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoMAAgAA4BaJZQCdAD0ZqUFwgAA/uDLUqSqIHAMjokUb+ES7BsHMcYzeNyl6XvTAJoOoMGpVdr+6RH1BOuAAA==",
  },
  marketOutreach: {
    src: "/images/photos/market-outreach.jpg",
    width: 925,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAAAQAgCdASoMAAgAA4BaJbACdAEe4FjXD4uAAP6RfDrzlPxQmCrVgM9IfhsscCixOyFEBYGRQFXsLaqaz8+jvQrCtxk3lRzQkP8m1YXzxlna1YQgAAA=",
  },
  youthConference: {
    src: "/images/photos/youth-conference.jpg",
    width: 924,
    height: 617,
    blurDataURL:
      "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAACwAQCdASoMAAgAA4BaJQBOgCHM+//gAP7VDYAcnMEgiZRvTNdgg16RjcnyEZiweug0nw7cxvPeKihpdnDyqfZE4AA=",
  },
} as const satisfies Record<string, PhotoSource>;

export type PhotoKey = keyof typeof photos;

/** Card and detail-page photo per program slug (see the seed programs). */
export const programPhotos: Partial<Record<string, PhotoKey>> = {
  "plastic-free-communities": "wasteBins",
  "water-justice": "oceanBootcamp",
  "climate-education": "energyExchange",
  "community-outreach": "communitySession",
  "youth-women-leadership": "youngWomen",
};

/** Home gallery while no gallery items are published in the CMS. */
export const galleryPhotos: readonly PhotoKey[] = [
  "seedlings",
  "marketOutreach",
  "celebration",
  "treePlanting",
  "youthConference",
  "sdgPartners",
];

/** Background photo for each inner page hero. */
export const pageHeroPhotos = {
  about: "teamGathering",
  ourWork: "marketCleanup",
  impact: "sdgPartners",
  getInvolved: "treePlanting",
  volunteer: "seedlings",
  partner: "teamGathering",
  news: "youthConference",
  events: "celebration",
  contact: "marketOutreach",
} as const satisfies Record<string, PhotoKey>;

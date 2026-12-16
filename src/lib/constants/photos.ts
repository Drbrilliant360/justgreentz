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
  // Supplied by JustGreenTz: Mabibo Safi Initiative, Mabibo market, October 2026.
  mabiboSafi: {
    src: "/images/photos/mabibo-safi-volunteers.jpg",
    width: 1920,
    height: 1280,
    blurDataURL:
      "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADwAQCdASoMAAgABABoJbACdADhjnvttOAA8D0XFmO1j1gAzmfxYJ+U9e20v+ZxvLfYWA45RxlKUuAPEGFn0PfLw/rJnlmAAAA=",
  },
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
  // Cropped from the JustGreenTz 2025 Annual Report (150 dpi pages; ask JGTZ for originals).
  reportTeam: {
    src: "/images/photos/report-team-thumbs-up.jpg",
    width: 915,
    height: 675,
    blurDataURL:
      "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAAAwAgCdASoMAAkABABoJYwCdAEQ/iB+tTdwAAD9dyiPioPP6jYnNxltW2MhCgXcA3Bhu3HpUDnmvjcHvuHziqJuvSlEcSsljktWAwwAAAA=",
  },
  sayNoToPlastics: {
    src: "/images/photos/say-no-to-plastics.jpg",
    width: 562,
    height: 557,
    blurDataURL:
      "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAABQAgCdASoMAAwABABoJaACdIExF8hMl5TMGgAA/k0Bikcp2+uQW+qq7Znc2DMhwioPhzeNhJznlMvTR9z9E5jGnu9XHXJ1A+z5O8PswAA=",
  },
  schoolClimateSigns: {
    src: "/images/photos/school-climate-signs.jpg",
    width: 1240,
    height: 663,
    blurDataURL:
      "data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAACwAQCdASoMAAYABABoJYwCdADZlOfgAP61Y57CctRp9ZVPSFVcLlDWCk6ieyRhTMPXM6XaeRICBg1sAAA=",
  },
  sdgSigns: {
    src: "/images/photos/sdg-climate-partnerships.jpg",
    width: 1240,
    height: 705,
    blurDataURL:
      "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAQCdASoMAAcABABoJYgCdACpjGb3oAD+eOwePMTMjDZhxHCyL26QzeXLeFGisUP+M+EGn6z8xZkR6PTQAgCv1Tkn0ktBFaCbzgUsAAA=",
  },
  kindnessInAction: {
    src: "/images/photos/kindness-in-action.jpg",
    width: 594,
    height: 383,
    blurDataURL:
      "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAAAwAgCdASoMAAgABABoJZACdAYp5banzOjIAAD0avuiLsr7Tx3uQUcmeBqvta7oFSaUCuetQBRjx/C7Xz+uE3jUPCAx3dfmxP1oAA==",
  },
  awards2025: {
    src: "/images/photos/awards-2025.jpg",
    width: 975,
    height: 597,
    blurDataURL:
      "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAACQAQCdASoMAAcABABoJQBOgBIgQgAAzXTFoK9W9BjLZb+3Pp03NfrM+FfbZIiF/YrmKxlCg4pziYLFNrBF8AAA",
  },
  teamOffice: {
    src: "/images/photos/team-office.jpg",
    width: 909,
    height: 787,
    blurDataURL:
      "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAACwAQCdASoMAAoABABoJYwAApvsZl0AAP66hH8AGHI+ieTLv6iYpqHlRd/tDw0lruKMVlDuQ9VdXHIYn7PizbIH/tAAAA==",
  },
  handsCircle: {
    src: "/images/photos/hands-circle.jpg",
    width: 528,
    height: 525,
    blurDataURL:
      "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoMAAwABABoJYwCdACUebgMgYAA++SbLWFNukURSVKESbPuBwmPtF+CXxSRCOup56SfJyl3jFfrEB691YMoAAAA",
  },
} as const satisfies Record<string, PhotoSource>;

export type PhotoKey = keyof typeof photos;

/** Card and detail-page photo per program slug (see the seed programs). */
export const programPhotos: Partial<Record<string, PhotoKey>> = {
  "community-environmental-action": "wasteBins",
  "climate-education": "schoolClimateSigns",
  "youth-women-leadership": "youngWomen",
  partnerships: "kindnessInAction",
  "water-justice": "oceanBootcamp",
};

/** Cover photo per news post slug while the CMS post has none. */
export const postPhotos: Partial<Record<string, PhotoKey>> = {
  "annual-report-2025": "reportTeam",
  "two-awards-2025": "awards2025",
  "ambassador-spotlight-debora-saguda": "sayNoToPlastics",
  "kindness-in-action-season-2": "kindnessInAction",
};

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

/** Team and ambassador portraits from the 2025 Annual Report, keyed by the person's name. */
const portraitNames = [
  "Maria Mukami",
  "Peter Mhando",
  "Tumaini Kimbisa",
  "Mary Raphael",
  "Isihaka Zahiri",
  "Irene Fadhili",
  "Rahma Muhibu",
  "Veronica Mnonje",
  "Rich Benedicto",
  "Anwar Ghusub Salum",
  "Ummy Ramadhan",
  "Brian Mapendo",
  "Noreen Arnold Kimaro",
  "Harrison Roman Mallya",
  "Debora Edward Saguda",
  "Luqmani Ally Seif",
];

/** A person's portrait while the CMS has no photo for them; the alt text is their name. */
export function personPhoto(name: string | null | undefined) {
  return name && portraitNames.includes(name)
    ? { src: `/images/team/${slugify(name)}.jpg`, alt: name }
    : undefined;
}

/** Partner logos supplied by JustGreenTz (December 2026), keyed by partner name. */
export const partnerLogos: Partial<
  Record<string, { src: string; width: number; height: number }>
> = {
  "Ufaulu Project": {
    src: "/images/partners/ufaulu-project.png",
    width: 388,
    height: 240,
  },
  EmpowerHer: {
    src: "/images/partners/empowerher.png",
    width: 250,
    height: 80,
  },
  "Kilimo Smart": {
    src: "/images/partners/kilimo-smart.png",
    width: 230,
    height: 70,
  },
  "Environmental Conservation Community of Tanzania (ECCT)": {
    src: "/images/partners/ecct.png",
    width: 240,
    height: 240,
  },
  "Green Conservers": {
    src: "/images/partners/green-conservers.png",
    width: 269,
    height: 240,
  },
  "Mo Dewji Foundation": {
    src: "/images/partners/mo-dewji-foundation.png",
    width: 330,
    height: 240,
  },
  "RePower Tanzania": {
    src: "/images/partners/repower-tanzania.png",
    width: 480,
    height: 171,
  },
  "350": {
    src: "/images/partners/350.png",
    width: 434,
    height: 240,
  },
  SafeSip: {
    src: "/images/partners/safesip.png",
    width: 265,
    height: 240,
  },
  "The Climate Hub": {
    src: "/images/partners/the-climate-hub.png",
    width: 480,
    height: 186,
  },
};

/** Reports served from /public while none is uploaded in the CMS. */
export const localReports = [
  {
    id: "annual-report-2025",
    year: 2025,
    url: "/reports/justgreentz-annual-report-2025.pdf",
    size: 7_050_174,
  },
] as const;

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
  about: "reportTeam",
  ourWork: "marketCleanup",
  impact: "sdgSigns",
  getInvolved: "treePlanting",
  volunteer: "seedlings",
  partner: "teamGathering",
  news: "youthConference",
  events: "celebration",
  contact: "marketOutreach",
} as const satisfies Record<string, PhotoKey>;

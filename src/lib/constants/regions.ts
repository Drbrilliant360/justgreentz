/** Region list for forms and filters (SPEC §14.4). */
export const mainlandRegions = [
  "Arusha",
  "Dar es Salaam",
  "Dodoma",
  "Geita",
  "Iringa",
  "Kagera",
  "Katavi",
  "Kigoma",
  "Kilimanjaro",
  "Lindi",
  "Manyara",
  "Mara",
  "Mbeya",
  "Morogoro",
  "Mtwara",
  "Mwanza",
  "Njombe",
  "Pwani",
  "Rukwa",
  "Ruvuma",
  "Shinyanga",
  "Simiyu",
  "Singida",
  "Songwe",
  "Tabora",
  "Tanga",
] as const;

export const zanzibarRegions = [
  "Kaskazini Pemba",
  "Kusini Pemba",
  "Kaskazini Unguja",
  "Kusini Unguja",
  "Mjini Magharibi",
] as const;

export const OUTSIDE_TANZANIA = "Outside Tanzania";

export const regions = [
  ...mainlandRegions,
  ...zanzibarRegions,
  OUTSIDE_TANZANIA,
] as const;

export type Region = (typeof regions)[number];

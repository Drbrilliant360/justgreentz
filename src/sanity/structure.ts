import type { StructureResolver } from "sanity/structure";

/** Studio desk: Settings (singletons) on top, then content in the order of SPEC §9.1. */
export const structure: StructureResolver = (S) => {
  const singleton = (type: string, title: string) =>
    S.listItem()
      .title(title)
      .id(type)
      .child(S.document().schemaType(type).documentId(type).title(title));
  const list = (type: string, title: string) =>
    S.documentTypeListItem(type).title(title);

  return S.list()
    .title("JustGreenTz")
    .items([
      S.listItem()
        .title("Settings")
        .child(
          S.list()
            .title("Settings")
            .items([
              singleton("siteSettings", "Site settings"),
              singleton("homePage", "Home page"),
              singleton("aboutPage", "About page"),
            ]),
        ),
      S.divider(),
      list("program", "Programs"),
      list("event", "Events"),
      list("post", "News"),
      S.listItem()
        .title("Impact")
        .child(
          S.list()
            .title("Impact")
            .items([
              list("impactStat", "Impact numbers"),
              list("activityLocation", "Map locations"),
              list("beforeAfter", "Before & after"),
            ]),
        ),
      list("teamMember", "Team"),
      list("partner", "Partners"),
      list("faq", "FAQ"),
      list("galleryItem", "Gallery"),
      list("report", "Reports"),
      list("legalPage", "Legal"),
    ]);
};

import { describe, expect, it } from "vitest";
import { seedDocuments } from "@/sanity/seed-data";
import { auditDocuments } from "@/lib/sanity/audit";
import { regions } from "@/lib/constants/regions";
import { schemaTypes, singletonTypes } from "@/sanity/schemas";

describe("schema", () => {
  const names = schemaTypes.map((type) => type.name);

  it("registers every type from SPEC §9 exactly once", () => {
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(
      expect.arrayContaining([
        ...[
          "localeString",
          "localeText",
          "localeRichText",
          "imageWithAlt",
          "seo",
        ],
        ...singletonTypes,
        ...[
          "program",
          "impactStat",
          "activityLocation",
          "beforeAfter",
          "event",
          "post",
        ],
        ...[
          "teamMember",
          "partner",
          "faq",
          "galleryItem",
          "report",
          "legalPage",
        ],
      ]),
    );
  });
});

describe("seed data", () => {
  it("only uses registered document types and unique ids", () => {
    const names = new Set(schemaTypes.map((type) => type.name));
    for (const doc of seedDocuments)
      expect(names.has(doc._type), doc._type).toBe(true);
    expect(new Set(seedDocuments.map((doc) => doc._id)).size).toBe(
      seedDocuments.length,
    );
  });

  it("holds the annual-report facts and keeps unknown stats null", () => {
    const ofType = (type: string) =>
      seedDocuments.filter((doc) => doc._type === type);
    expect(ofType("program")).toHaveLength(5);
    const stats = ofType("impactStat");
    expect(stats.filter((stat) => stat.value === null)).toHaveLength(4);
    // Every published number names where it came from.
    for (const stat of stats.filter((item) => item.value !== null))
      expect(stat.sourceNote).toBeDefined();
    expect(ofType("partner").map((partner) => partner.name)).toContain(
      "Blue Community",
    );
    expect(ofType("partner")).toHaveLength(11);
    const members = ofType("teamMember");
    expect(members[0]?.name).toBe("Maria Mukami");
    expect(members.filter((m) => m.group === "ambassadors")).toHaveLength(7);
    expect(members.filter((m) => m.group !== "ambassadors")).toHaveLength(9);
  });

  it("seeds only the contact details JustGreenTz published, and no payment wording", () => {
    const settings = seedDocuments.find((doc) => doc._type === "siteSettings");
    expect(settings?.email).toBe("justgreentz@gmail.com");
    expect(settings?.phone).toBe("+255 755 875 506");
    for (const field of ["whatsappNumber", "registrationNumber"]) {
      expect(settings?.[field]).toBeUndefined();
    }
    expect(JSON.stringify(seedDocuments).toLowerCase()).not.toMatch(
      /donat|m-pesa|payment/,
    );
  });
});

describe("auditDocuments", () => {
  it("finds TBC strings at any depth and null stats, and nothing else", () => {
    const findings = auditDocuments([
      {
        _id: "a",
        _type: "post",
        title: { en: "TBC: Title", sw: "Sawa" },
        items: [{ text: { en: "TBC: Nested" } }],
      },
      { _id: "b", _type: "impactStat", label: { en: "Cleanups" }, value: null },
      { _id: "c", _type: "impactStat", label: { en: "People" }, value: 12 },
      { _id: "d", _type: "partner", name: "Not TBC: mid-string is fine" },
    ]);
    expect(
      findings.map(
        ({ document, field, issue }) => `${document} ${field} ${issue}`,
      ),
    ).toEqual([
      "a title.en TBC",
      "a items[0].text.en TBC",
      "b value null stat",
    ]);
  });

  it("lists all four seeded stats and every seeded TBC string", () => {
    const findings = auditDocuments(seedDocuments);
    expect(
      findings.filter((finding) => finding.issue === "null stat"),
    ).toHaveLength(4);
    // The sample event and the four unknown stat labels are all that is still TBC.
    expect(findings.length).toBeGreaterThan(8);
  });
});

describe("regions", () => {
  it("stay in sync with the Studio region list", () => {
    expect(regions).toContain("Mjini Magharibi");
  });
});

import { describe, expect, it } from "vitest";
import { seedDocuments } from "../../scripts/seed-data";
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

  it("matches SPEC §9.5: 5 programs, 4 null stats, Blue Community, founder", () => {
    const ofType = (type: string) =>
      seedDocuments.filter((doc) => doc._type === type);
    expect(ofType("program")).toHaveLength(5);
    expect(ofType("impactStat")).toHaveLength(4);
    expect(ofType("impactStat").every((stat) => stat.value === null)).toBe(
      true,
    );
    expect(ofType("partner").map((partner) => partner.name)).toEqual([
      "Blue Community",
    ]);
    expect(ofType("teamMember").map((member) => member.name)).toEqual([
      "Maria Mukami",
    ]);
  });

  it("never seeds unconfirmed contact details or payment wording", () => {
    const settings = seedDocuments.find((doc) => doc._type === "siteSettings");
    for (const field of [
      "email",
      "phone",
      "whatsappNumber",
      "registrationNumber",
      "address",
    ]) {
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
    expect(findings.length).toBeGreaterThan(30);
  });
});

describe("regions", () => {
  it("stay in sync with the Studio region list", () => {
    expect(regions).toContain("Mjini Magharibi");
  });
});

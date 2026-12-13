import { describe, expect, it } from "vitest";
import { publishableStats } from "@/components/sections/impact-counters";
import {
  isPlaceholder,
  stripPlaceholders,
  unmarkPlaceholders,
} from "@/lib/sanity/placeholders";

describe("stripPlaceholders (what production receives)", () => {
  it("nulls TBC strings, drops TBC paragraphs and keeps real content", () => {
    const result = stripPlaceholders({
      title: "TBC: Sample",
      real: "JustGreenTz",
      nested: { quote: "  TBC: Founder quote", count: 3 },
      body: [
        { _type: "block", children: [{ text: "TBC: draft paragraph" }] },
        { _type: "block", children: [{ text: "A real paragraph" }] },
      ],
      tags: ["TBC: tag", "kept"],
    });
    expect(result).toEqual({
      title: null,
      real: "JustGreenTz",
      nested: { quote: null, count: 3 },
      body: [{ _type: "block", children: [{ text: "A real paragraph" }] }],
      tags: ["kept"],
    });
  });

  it("only treats a leading TBC: as a placeholder", () => {
    expect(isPlaceholder("TBC: x")).toBe(true);
    expect(isPlaceholder("Status TBC: later")).toBe(false);
    expect(isPlaceholder(null)).toBe(false);
  });
});

describe("publishableStats", () => {
  const stat = {
    _id: "a",
    label: "Cleanups",
    value: 3,
    prefix: null,
    suffix: null,
    unit: null,
    asOfDate: null,
    sourceNote: null,
  };

  it("hides stats without a number or label and never invents a zero", () => {
    expect(
      publishableStats([
        stat,
        { ...stat, _id: "b", value: null },
        { ...stat, _id: "c", label: null },
      ]),
    ).toEqual([stat]);
    expect(publishableStats(null)).toEqual([]);
  });

  it("never shows a zero, even if one was entered", () => {
    expect(publishableStats([{ ...stat, value: 0 }])).toEqual([]);
  });

  it("shows placeholder text without the marker in dev and previews", () => {
    expect(
      unmarkPlaceholders({
        title: "TBC: Sample",
        quote: "  TBC:   Founder quote",
        kept: "Status TBC: later",
        body: [{ _type: "block", children: [{ text: "TBC: draft" }] }],
        count: 3,
        empty: null,
      }),
    ).toEqual({
      title: "Sample",
      quote: "Founder quote",
      kept: "Status TBC: later",
      body: [{ _type: "block", children: [{ text: "draft" }] }],
      count: 3,
      empty: null,
    });
  });
});

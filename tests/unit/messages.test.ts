import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import sw from "../../messages/sw.json";

type Tree = { [key: string]: string | Tree };

const keys = (tree: Tree, prefix = ""): string[] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string"
      ? [`${prefix}${key}`]
      : keys(value, `${prefix}${key}.`),
  );

describe("messages", () => {
  it("has the same keys in English and Kiswahili", () => {
    expect(keys(sw).sort()).toEqual(keys(en).sort());
  });

  it("contains no payment or donation wording (SPEC §1.2)", () => {
    const text = JSON.stringify([en, sw]).toLowerCase();
    for (const word of [
      "donat",
      "m-pesa",
      "mpesa",
      "payment",
      "changia",
      "mchango",
    ]) {
      expect(text).not.toContain(word);
    }
  });
});

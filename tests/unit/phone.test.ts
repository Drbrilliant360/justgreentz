import { describe, expect, it } from "vitest";
import { isTzPhone, normalizeTzPhone } from "@/lib/validation/phone";

describe("normalizeTzPhone", () => {
  it.each([
    ["0712345678", "+255712345678"],
    ["0612345678", "+255612345678"],
    ["+255712345678", "+255712345678"],
    ["255712345678", "+255712345678"],
    ["0712 345 678", "+255712345678"],
    ["+255 (712) 345-678", "+255712345678"],
  ])("normalises %s", (input, expected) => {
    expect(normalizeTzPhone(input)).toBe(expected);
  });

  it.each([
    "",
    "12345",
    "0812345678",
    "071234567",
    "07123456789",
    "+254712345678",
    "abc",
  ])("rejects %s", (input) => {
    expect(normalizeTzPhone(input)).toBeNull();
    expect(isTzPhone(input)).toBe(false);
  });
});

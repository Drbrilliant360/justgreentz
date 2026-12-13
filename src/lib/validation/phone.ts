/** Tanzanian mobile numbers (SPEC §11.1): 07XXXXXXXX, 06XXXXXXXX, +2557…, 2557… */
const TZ_PHONE = /^(?:\+?255|0)([67]\d{8})$/;

/** Returns the number as +255XXXXXXXXX, or null when it is not a valid TZ mobile number. */
export function normalizeTzPhone(input: string): string | null {
  const match = TZ_PHONE.exec(input.replace(/[\s\-().]/g, ""));
  return match ? `+255${match[1]}` : null;
}

export function isTzPhone(input: string) {
  return normalizeTzPhone(input) !== null;
}

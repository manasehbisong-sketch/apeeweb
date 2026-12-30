// lib/public-copy.ts
export function isDisplayableCopy(
  value: string | null | undefined,
): value is string {
  const text = value?.trim().replace(/\s+/g, " ");
  if (!text) return false;

  const compact = text.replace(/\s/g, "");
  if (/^([a-z0-9])\1+$/i.test(compact)) return false;
  if (/^([a-z0-9]{1,2})\1{2,}.{0,2}$/i.test(compact)) return false;

  // Reject 5+ repeated LETTERS (gibberish like "aaaaa"), but allow repeated digits ("50000")
  if (/([a-z])\1{4,}/i.test(text)) return false;

  const letters = text.match(/[a-zàâäæçéèêëîïôöœùûüÿ]/gi) ?? [];
  if (letters.length >= 24) {
    const vowels = text.match(/[aeiouyàâäæéèêëîïôöœùûüÿ]/gi) ?? [];
    if (vowels.length / letters.length < 0.18) return false;
  }

  return true;
}

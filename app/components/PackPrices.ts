import type { Pack } from "../catalog";
// Identify a single pack quantity. Keep the remaining label as the comparison
// group, so a different strength, formulation or package is priced separately.
export function unitPrices(packs: Pack[]) {
  const parsed = packs.map(({ label, price }) => {
    const normalized = label
      .toLowerCase()
      .replace(/\(s\)/g, "s")
      .replace(/\s+/g, " ")
      .trim();
    const match = normalized.match(
      /^(.*?)(?:^|\s)(\d+(?:\.\d+)?)\s*(tablets?|capsules?|bottles?|ml)(?:\s+(generic|brand))?$/,
    );
    if (
      !match ||
      Number(match[2]) <= 0 ||
      /(?:\d\s*[x×*]|[x×*]\s*\d|\bfree\b|\+)/i.test(normalized)
    )
      return null;
    const unit = match[3].replace(/s$/, "");
    const group = [match[1], unit, match[4] || ""].join("|");
    return {
      unit,
      group,
      quantity: Number(match[2]),
      rate: price / Number(match[2]),
    };
  });
  return parsed.map((p) =>
    p &&
    parsed.some((q) => q && q.group === p.group && q.quantity !== p.quantity)
      ? p
      : null,
  );
}

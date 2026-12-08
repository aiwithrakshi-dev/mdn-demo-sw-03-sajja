/*!
 * Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

export type CheckStatus = "pass" | "warn" | "fail" | "blocking";
export type Check = { key: string; label: string; status: CheckStatus; weight: number; evidence?: string };

export type ProductFacts = {
  title?: string | null;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
  image?: string | null;
  brand?: string | null;
  category?: string | null;
  material?: string | null;
  color?: string | null;
  size?: string | null;
  origin?: string | null;
  variants?: Array<{ sku?: string | null; price?: number | null; stock?: number | null; image?: string | null }>;
  declarations?: Record<string, unknown> | null;
};

const WEIGHTS = { identity: 15, title: 15, description: 10, category: 10, attributes: 15, offer: 15, images: 10, declarations: 10 } as const;

export function scoreProduct(facts: ProductFacts): { score: number; blocking: boolean; checks: Check[] } {
  const variants = facts.variants ?? [];
  const hasSku = variants.length > 0 && variants.every(v => Boolean(v.sku));
  const hasOffer = facts.price != null && facts.price > 0 && variants.every(v => v.price != null && v.price > 0);
  const hasAvailability = facts.stock != null && facts.stock >= 0 && variants.every(v => (v.stock ?? 0) >= 0);
  const checks: Check[] = [
    { key: "identity", label: "SKU or product identity", status: hasSku ? "pass" : "fail", weight: WEIGHTS.identity, evidence: hasSku ? "Every variant has a SKU" : "At least one variant is missing a SKU" },
    { key: "title", label: "Clear product title", status: facts.title && facts.title.length >= 30 && facts.title.length <= 150 && !/[!$]{2,}|\b(?:SALE|FREE|BEST)\b/i.test(facts.title) ? "pass" : "warn", weight: WEIGHTS.title, evidence: "Titles should state product type and key facts without promotion" },
    { key: "description", label: "Useful description", status: facts.description && facts.description.trim().split(/\s+/).length >= 20 ? "pass" : "warn", weight: WEIGHTS.description, evidence: "Description is scored from imported text only" },
    { key: "category", label: "Mapped category", status: facts.category ? "pass" : "fail", weight: WEIGHTS.category, evidence: facts.category ? `Mapped to ${facts.category}` : "No category mapping" },
    { key: "attributes", label: "Structured attributes", status: facts.material || facts.color || facts.size ? "pass" : "warn", weight: WEIGHTS.attributes, evidence: "Material, colour, or size is structured" },
    { key: "offer", label: "Price and availability", status: hasOffer && hasAvailability ? "pass" : "blocking", weight: WEIGHTS.offer, evidence: hasOffer && hasAvailability ? "Price and stock are present" : "Every feed item needs a valid price and availability" },
    { key: "images", label: "Product image", status: facts.image ? "pass" : "blocking", weight: WEIGHTS.images, evidence: facts.image ? "Imported image is present" : "A product image is required for feeds" },
    { key: "declarations", label: "India declarations", status: facts.category === "packaged-food" && !hasDeclarations(facts.declarations) ? "blocking" : "pass", weight: WEIGHTS.declarations, evidence: facts.category === "packaged-food" ? "Legal fields require person-provided values" : "Not required for this category" },
  ];
  const passedWeight = checks.reduce((sum, check) => sum + (check.status === "pass" ? check.weight : check.status === "warn" ? check.weight * 0.5 : 0), 0);
  return { score: Math.round(passedWeight), blocking: checks.some(check => check.status === "blocking"), checks };
}

export function hasDeclarations(value: Record<string, unknown> | null | undefined): boolean {
  if (!value) return false;
  const required = ["makerName", "makerAddress", "countryOfOrigin", "genericName", "netQuantity", "mrp", "consumerCare"];
  return required.every(key => typeof value[key] === "string" && String(value[key]).trim().length > 0);
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function extractSuggestions(text: string, category: string): Array<{ field: string; value: string; source: string; confidence: number; evidence: string }> {
  const haystack = text.toLowerCase();
  const patterns: Array<[string, RegExp, number]> = [
    ["material", /\b(pure\s+cotton|cotton|khadi|mulberry\s+silk|silk|linen|wool)\b/i, 94],
    ["color", /\b(indigo|rani\s+pink|mustard|peacock\s+blue|black|white|red|green|blue)\b/i, 92],
    ["pattern", /\b(ikat|block\s+print|kalamkari|solid|striped|floral)\b/i, 90],
    ["size", /\b(XXS|XS|S|M|L|XL|XXL|small|medium|large|\d{2,3}\s*cm)\b/i, 91],
    ["quantity", /\b(\d+(?:\.\d+)?\s*(?:kg|g|gm|ml|l|litre|liter))\b/i, 95],
  ];
  return patterns.flatMap(([field, pattern, confidence]) => {
    const match = text.match(pattern);
    if (!match || field === "quantity" && category !== "packaged-food") return [];
    return [{ field, value: match[1].replace(/\s+/g, " ").trim(), source: "text", confidence, evidence: match[0] }];
  });
}

export function feedItemAllowed(facts: ProductFacts): boolean {
  return !scoreProduct(facts).blocking;
}

export function escapeTextForRewrite(input: string): string {
  return input.replace(/\b(?:organic|handmade|certified|guaranteed|best|number\s*one|100%|zero\s*fee)\b/gi, "").replace(/\s{2,}/g, " ").trim();
}

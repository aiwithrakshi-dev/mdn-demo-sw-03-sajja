/*!
 * Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */
import bcrypt from "bcryptjs";
import { eq, inArray, sql } from "drizzle-orm";
import { getDb } from "../db";
import {
  sajjaActivity,
  sajjaAgents,
  sajjaAgentTests,
  sajjaDeclarations,
  sajjaEditBatches,
  sajjaFeedVersions,
  sajjaFixes,
  sajjaMemberships,
  sajjaOrganizations,
  sajjaProducts,
  sajjaReports,
  sajjaSeedMarkers,
  sajjaSettings,
  sajjaStores,
  sajjaSuggestions,
  sajjaUsers,
  sajjaVariants,
} from "../../drizzle/sajja-schema";
import { scoreProduct } from "./domain";

const VERSION = "sajja-demo-v1";
const IMAGE_ROOT = "/manus-storage/public/async-images/ZNDuGaxhcGJiGAL4QCfue8";
const PASSWORD = "Demo@12345";
const now = () => new Date();
const makeId = (prefix: string, n: number | string) => `${prefix}_${String(n).padStart(5, "0")}`;
function restrictedGtin(index: number): string {
  const base = `20${String(index).padStart(10, "0")}`;
  const sum = [...base].reverse().reduce((total, digit, position) => total + Number(digit) * (position % 2 === 0 ? 3 : 1), 0);
  return `${base}${(10 - (sum % 10)) % 10}`;
}

async function insertChunks(table: any, rows: unknown[], size = 250) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    if (chunk.length) await db.insert(table).values(chunk as any);
  }
}

function productSeed(index: number, category: "apparel" | "packaged-food", storeId: string, orgId: string) {
  const colors = ["indigo", "mustard", "rani pink", "peacock blue", "natural white"];
  const materials = category === "apparel" ? ["pure cotton", "khadi", "mulberry silk", "linen"] : [null];
  const name = category === "apparel" ? `${index % 4 === 0 ? "Hampi" : "Nandi"} ${["Handloom Kurta", "Ikat Dupatta", "Block Print Bedsheet", "Everyday Saree"][index % 4]}` : `${["Malnad Coffee", "Coorg Pepper", "Cardamom Blend", "South Indian Spice Mix"][index % 4]} ${index + 1}`;
  const title = category === "apparel" ? `${name} ${colors[index % colors.length]} ${materials[index % materials.length] ?? ""}`.trim() : `${name} ${["250 g", "500 g", "1 kg"][index % 3]}`;
  const description = category === "apparel" ? `A fictional ${materials[index % materials.length] ?? "cotton"} textile from the Sajja demo catalogue. The ${colors[index % colors.length]} piece is listed with imported product details for catalog readiness review.` : `A fictional packaged food item from the Sajja demo catalogue. Imported quantity and store text are retained for a person to review before publication.`;
  const price = category === "apparel" ? 899 + (index % 9) * 100 : 220 + (index % 8) * 45;
  const imageIndex = category === "apparel" ? (index % 4 === 2 ? 2 : 1) : (index % 4 === 0 ? 3 : 4);
  const image = index > 0 && index % 17 === 0 ? null : `${IMAGE_ROOT}/image-${imageIndex}.webp`;
  return { id: makeId(storeId, index), orgId, storeId, externalId: `${storeId}-product-${index + 1}`, handle: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + `-${index + 1}`, title, description, category: category === "apparel" ? "apparel" : "packaged-food", image, price, stock: index % 23 === 0 ? 0 : 8 + (index % 31), brand: category === "apparel" ? "Hampi Handloom" : "Malnad Spice Co.", material: category === "apparel" ? materials[index % materials.length] : null, color: category === "apparel" ? colors[index % colors.length] : null, size: category === "apparel" ? ["S", "M", "L", "XL"][index % 4] : null, origin: null, status: "imported", declarations: {}, raw: { source: "deterministic-demo-seed", index }, deletedAt: null };
}

export async function seedSajja(): Promise<{ seeded: boolean; evidence: Record<string, number | string> }> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const existing = await db.select().from(sajjaSeedMarkers).where(eq(sajjaSeedMarkers.version, VERSION)).limit(1);
  if (existing.length) return { seeded: false, evidence: existing[0].evidence as Record<string, number | string> };

  const nandiOrg = "org_nandi_commerce";
  const hampiOrg = "org_hampi_owner";
  const hampiStore = "store_nandi_hampi";
  const spiceStore = "store_nandi_malnad";
  const ownerHampiStore = "store_hampi_owner";
  const [passwordHash] = await Promise.all([bcrypt.hash(PASSWORD, 12)]);

  await insertChunks(sajjaOrganizations, [
    { id: nandiOrg, kind: "agency", name: "Nandi Commerce Studio", settings: { demo: true, country: "IN" }, watermarkOn: true, skusUsed: 0 },
    { id: hampiOrg, kind: "store_owner", name: "Hampi Handloom", settings: { demo: true, country: "IN" }, watermarkOn: true, skusUsed: 0 },
  ]);
  const accounts = [
    ["user_owner_nandi", "owner@nandi.demo", "Nandi Owner", "owner"],
    ["user_editor_nandi", "editor@nandi.demo", "Nandi Catalog Editor", "catalog_editor"],
    ["user_compliance_nandi", "compliance@nandi.demo", "Nandi Compliance Reviewer", "compliance_reviewer"],
    ["user_viewer_nandi", "viewer@nandi.demo", "Nandi Viewer", "viewer"],
    ["user_owner_hampi", "owner@hampi.demo", "Hampi Owner", "owner"],
    ["user_admin_sajja", "admin@sajja.demo", "Sajja Platform Admin", "platform_admin"],
  ] as const;
  await insertChunks(sajjaUsers, accounts.map(([id, email, name, role]) => ({ id, email, name, passwordHash, role, failedLogins: 0, lockedUntil: null, theme: "light" })));
  await insertChunks(sajjaStores, [
    { id: hampiStore, orgId: nandiOrg, name: "Hampi Handloom", platform: "shopify", storefrontUrl: "https://hampi-handloom.demo", location: "Bengaluru", currency: "INR", connection: "simulated", defaultPolicies: { shipping: "Store policy", returns: "Store policy" }, deletedAt: null },
    { id: spiceStore, orgId: nandiOrg, name: "Malnad Spice Co.", platform: "woocommerce", storefrontUrl: "https://malnad-spice.demo", location: "Sakleshpur", currency: "INR", connection: "simulated", defaultPolicies: { shipping: "Store policy", returns: "Store policy" }, deletedAt: null },
    { id: ownerHampiStore, orgId: hampiOrg, name: "Hampi Handloom", platform: "shopify", storefrontUrl: "https://hampi-handloom.demo", location: "Bengaluru", currency: "INR", connection: "simulated", defaultPolicies: { shipping: "Store policy", returns: "Store policy" }, deletedAt: null },
  ]);
  await insertChunks(sajjaMemberships, [
    { id: "membership_owner_nandi", userId: "user_owner_nandi", orgId: nandiOrg, role: "owner", storeIds: [hampiStore, spiceStore] },
    { id: "membership_editor_nandi", userId: "user_editor_nandi", orgId: nandiOrg, role: "catalog_editor", storeIds: [hampiStore, spiceStore] },
    { id: "membership_compliance_nandi", userId: "user_compliance_nandi", orgId: nandiOrg, role: "compliance_reviewer", storeIds: [hampiStore, spiceStore] },
    { id: "membership_viewer_nandi", userId: "user_viewer_nandi", orgId: nandiOrg, role: "viewer", storeIds: [hampiStore, spiceStore] },
    { id: "membership_owner_hampi", userId: "user_owner_hampi", orgId: hampiOrg, role: "owner", storeIds: [ownerHampiStore] },
    { id: "membership_admin_nandi", userId: "user_admin_sajja", orgId: nandiOrg, role: "platform_admin", storeIds: [hampiStore, spiceStore] },
    { id: "membership_admin_hampi", userId: "user_admin_sajja", orgId: hampiOrg, role: "platform_admin", storeIds: [ownerHampiStore] },
  ]);

  const productRows = [
    ...Array.from({ length: 420 }, (_, i) => productSeed(i, "apparel", hampiStore, nandiOrg)),
    ...Array.from({ length: 160 }, (_, i) => productSeed(i, "packaged-food", spiceStore, nandiOrg)),
    ...Array.from({ length: 420 }, (_, i) => productSeed(i, "apparel", ownerHampiStore, hampiOrg)),
  ];
  await insertChunks(sajjaProducts, productRows);

  const variantRows = productRows.flatMap((product, productIndex) => {
    const count = product.category === "apparel" ? 3 : 2;
    return Array.from({ length: count }, (_, variantIndex) => ({
      id: `${product.id}_variant_${variantIndex + 1}`,
      orgId: product.orgId,
      productId: product.id,
      sku: `${product.storeId.toUpperCase()}-${productIndex + 1}-${variantIndex + 1}`,
      gtin: productIndex % 7 === 0 ? restrictedGtin(productIndex) : null,
      mpn: `MPN-${productIndex + 1}`,
      options: product.category === "apparel" ? { size: ["S", "M", "L"][variantIndex], color: product.color ?? "" } : { pack: variantIndex === 0 ? "250 g" : "500 g" },
      price: product.price,
      stock: Math.max(0, product.stock - variantIndex),
      image: product.image,
    }));
  });
  await insertChunks(sajjaVariants, variantRows);

  const suggestionRows = productRows.slice(0, 300).map((product, index) => ({ id: `suggestion_${product.id}`, orgId: product.orgId, productId: product.id, field: product.category === "packaged-food" ? "quantity" : "material", value: product.category === "packaged-food" ? `${index % 2 ? "500" : "250"} g` : product.material ?? "pure cotton", source: "text", confidence: product.category === "packaged-food" ? 95 : 93, evidence: product.category === "packaged-food" ? "Quantity found in imported title" : "Fabric found in imported description", status: index % 5 === 0 ? "accepted" : "suggested" }));
  await insertChunks(sajjaSuggestions, suggestionRows);
  await insertChunks(sajjaFixes, productRows.slice(0, 120).map((product, index) => ({ id: `fix_${product.id}`, orgId: product.orgId, productId: product.id, field: "description", beforeValue: product.description, afterValue: `${product.description} Imported facts are preserved for review.`, source: "suggestion", status: index % 2 ? "exported" : "approved", approvedBy: "user_owner_nandi", batchId: index < 50 ? "batch_seed_approved" : null })));
  await insertChunks(sajjaEditBatches, [{ id: "batch_seed_approved", orgId: nandiOrg, userId: "user_owner_nandi", description: "Seeded approved catalog improvements", changes: productRows.slice(0, 50).map(p => ({ productId: p.id, field: "description" })) }]);

  const agents = [
    ["chatgpt-shopping", "ChatGPT shopping"], ["google-ai-mode", "Google AI Mode"], ["perplexity", "Perplexity"], ["copilot", "Copilot"],
  ] as const;
  await insertChunks(sajjaAgents, agents.map(([key, name]) => ({ id: `agent_${key}`, key, name, profile: { structuredFields: key === "google-ai-mode", attributes: key === "perplexity", descriptions: key === "copilot" }, simulated: true })));
  const seededTests = Array.from({ length: 40 }, (_, index) => {
    const storeId = index % 2 ? spiceStore : hampiStore;
    const candidates = productRows.filter(product => product.storeId === storeId).slice(index % 10, index % 10 + 3);
    const picks = candidates.map((product, rank) => ({ title: product.title, score: Math.max(50, 91 - rank * 7), reason: rank === 0 ? "Structured category and offer match" : "Lower completeness", image: product.image, price: product.price }));
    return { id: `agent_test_seed_${index + 1}`, orgId: nandiOrg, storeId, query: index % 2 ? "pepper under ₹500" : "indigo cotton kurta in medium", agent: agents[index % agents.length][0], simulated: true, picks, before: picks.map(p => ({ ...p, score: p.score - 12 })), after: picks };
  });
  await insertChunks(sajjaAgentTests, seededTests);
  await insertChunks(sajjaFeedVersions, [hampiStore, spiceStore, ownerHampiStore].flatMap((storeId, storeIndex) => ["google_merchant", "openai_product_feed", "product_json_ld", "shopify_csv", "woocommerce_csv"].map((profile, profileIndex) => ({ id: `feed_seed_${storeIndex}_${profileIndex}`, orgId: storeId === ownerHampiStore ? hampiOrg : nandiOrg, storeId, name: profile.replaceAll("_", " "), profile, profileVersion: "2026-01", items: storeId === spiceStore ? 110 : 300, errors: profileIndex === 0 ? [{ code: "missing_gtin", count: 4 }] : [], warnings: [{ code: "simulated", message: "Profile is simulated; check current publisher specification." }], status: profileIndex === 0 ? "warning" : "ready", payload: JSON.stringify({ profile, generated: "seed", items: storeId === spiceStore ? 110 : 300 }) }))));
  await insertChunks(sajjaActivity, Array.from({ length: 24 }, (_, index) => ({ id: `activity_seed_${index + 1}`, orgId: nandiOrg, userId: index % 2 ? "user_owner_nandi" : "user_editor_nandi", text: index % 3 ? "Readiness scores recalculated for imported products" : "Suggestion accepted with source evidence", type: index % 3 ? "score" : "suggestion", metadata: { seed: true, index } })));
  await insertChunks(sajjaReports, [{ id: "report_seed_nandi", orgId: nandiOrg, storeId: null, period: "2026-12", html: "<html><body><h1>Sajja readiness report</h1><p>Demo mode report. PDF unavailable in this backend-only build.</p></body></html>", shareTokenHash: null, expiresAt: new Date(Date.now() + 7 * 86400000) }]);
  await insertChunks(sajjaDeclarations, [{ id: "declaration_seed_spice", orgId: nandiOrg, productId: productRows.find(p => p.storeId === spiceStore)?.id ?? "", fields: {}, acceptedBy: null, acceptedAt: null }]);
  await insertChunks(sajjaSettings, [{ orgId: nandiOrg, values: { demoMode: true, plan: "Demo plan, no billing", country: "IN" } }, { orgId: hampiOrg, values: { demoMode: true, plan: "Demo plan, no billing", country: "IN" } }]);

  const evidence = { organizations: 2, users: 6, stores: 3, products: productRows.length, variants: variantRows.length, suggestions: suggestionRows.length, fixes: 120, feeds: 15, agentTests: 40, marker: VERSION };
  await db.insert(sajjaSeedMarkers).values({ version: VERSION, evidence });
  return { seeded: true, evidence };
}

export async function ensureDemoImageFixtures(): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const version = "sajja-demo-images-v4";
  if ((await db.select().from(sajjaSeedMarkers).where(eq(sajjaSeedMarkers.version, version)).limit(1)).length) return;
  const demoProducts = await db.select().from(sajjaProducts).where(inArray(sajjaProducts.orgId, ["org_nandi_commerce", "org_hampi_owner"]));
  const imageGroups = new Map<number, string[]>();
  for (const product of demoProducts as any[]) {
    if (typeof product.image !== "string" || !product.image.startsWith("https://placehold.co/")) continue;
    const imageIndex = product.category === "packaged-food" ? (/coffee/i.test(product.title) ? 3 : 4) : (/textile|bedsheet|saree/i.test(product.title) ? 2 : 1);
    const ids = imageGroups.get(imageIndex) ?? [];
    ids.push(product.id);
    imageGroups.set(imageIndex, ids);
  }
  for (const [imageIndex, productIds] of imageGroups) {
    const image = `${IMAGE_ROOT}/image-${imageIndex}.webp`;
    await db.update(sajjaProducts).set({ image }).where(inArray(sajjaProducts.id, productIds));
    await db.update(sajjaVariants).set({ image }).where(inArray(sajjaVariants.productId, productIds));
  }
  const suggestions = await db.select().from(sajjaSuggestions).where(inArray(sajjaSuggestions.orgId, ["org_nandi_commerce", "org_hampi_owner"]));
  const seededSuggestionIds = (suggestions as any[]).filter(suggestion => /^suggestion_store_/.test(String(suggestion.id))).map(suggestion => suggestion.id);
  if (seededSuggestionIds.length) await db.update(sajjaSuggestions).set({ status: "suggested" }).where(inArray(sajjaSuggestions.id, seededSuggestionIds));
  const tests = await db.select().from(sajjaAgentTests).where(inArray(sajjaAgentTests.orgId, ["org_nandi_commerce", "org_hampi_owner"]));
  const seededTests = (tests as any[]).filter(test => String(test.id).startsWith("agent_test_seed_"));
  if (seededTests.length) await db.update(sajjaAgentTests).set({ before: [], after: sql`${sajjaAgentTests.picks}` }).where(inArray(sajjaAgentTests.id, seededTests.map((test: any) => test.id)));
  const demoVariants = await db.select().from(sajjaVariants).where(inArray(sajjaVariants.orgId, ["org_nandi_commerce", "org_hampi_owner"]));
  const repairs = (demoVariants as any[]).filter(variant => variant.gtin && variant.id.startsWith("variant_")).map((variant, index) => ({ id: variant.id, gtin: restrictedGtin(index) }));
  for (let offset = 0; offset < repairs.length; offset += 250) {
    const batch = repairs.slice(offset, offset + 250);
    const cases = batch.map(row => sql`when ${sajjaVariants.id} = ${row.id} then ${row.gtin}`);
    await db.update(sajjaVariants).set({ gtin: sql`case ${sql.join(cases, sql` `)} else ${sajjaVariants.gtin} end` }).where(inArray(sajjaVariants.id, batch.map(row => row.id)));
  }
  const evidence = { updated: "placeholder demo images, pending suggestions, honest agent snapshots and valid GTINs", imageRoot: IMAGE_ROOT, pendingSuggestions: seededSuggestionIds.length };
  await db.insert(sajjaSeedMarkers).values({ version, evidence }).onDuplicateKeyUpdate({ set: { evidence } });
}

export async function calculateSeedScore(product: { title: string; description: string; price: number | null; stock: number; image: string | null; brand: string | null; category: string; material: string | null; color: string | null; size: string | null; origin: string | null; declarations: Record<string, unknown> }, variants: Array<{ sku: string; price: number | null; stock: number; image: string | null }>) {
  return scoreProduct({ ...product, variants });
}

/*!
 * Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */
import crypto from "node:crypto";
import { Router, type Express, type Request, type Response, type NextFunction } from "express";
import { parse as parseCookie } from "cookie";
import bcrypt from "bcryptjs";
import Papa from "papaparse";
import { and, desc, eq, inArray, like, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../db";
import {
  sajjaActivity,
  sajjaAgentTests,
  sajjaDeclarations,
  sajjaEditBatches,
  sajjaFeedVersions,
  sajjaFixes,
  sajjaImports,
  sajjaInvites,
  sajjaJobs,
  sajjaMemberships,
  sajjaOrganizations,
  sajjaOutbox,
  sajjaPasswordResets,
  sajjaProducts,
  sajjaReports,
  sajjaSessions,
  sajjaSettings,
  sajjaStores,
  sajjaSuggestions,
  sajjaUsers,
  sajjaVariants,
} from "../../drizzle/sajja-schema";
import { escapeCsvCell, extractSuggestions, feedItemAllowed, scoreProduct } from "./domain";
import { ensureDemoImageFixtures, seedSajja } from "./seed";

const COOKIE = "sj_session";
const serializeCookie = (name: string, value: string, options: { httpOnly?: boolean; secure?: boolean; sameSite?: "none" | "lax"; path?: string; maxAge?: number }) => `${name}=${encodeURIComponent(value)}${options.maxAge !== undefined ? `; Max-Age=${options.maxAge}` : ""}${options.path ? `; Path=${options.path}` : ""}${options.httpOnly ? "; HttpOnly" : ""}${options.secure ? "; Secure" : ""}${options.sameSite ? `; SameSite=${options.sameSite === "none" ? "None" : "Lax"}` : ""}`;
const SESSION_DAYS = 14;
const roles = ["platform_admin", "owner", "catalog_editor", "compliance_reviewer", "viewer"] as const;
type Role = (typeof roles)[number];
type Auth = { user: any; org: any; membership: any; orgId: string };
type AuthedRequest = Request & { sajjaAuth?: Auth };
const EDITABLE_FIELDS = new Set(["title", "description", "category", "material", "color", "size", "origin", "price", "stock", "image"]);
const DECLARATION_FIELDS = ["makerName", "makerAddress", "countryOfOrigin", "genericName", "netQuantity", "mrp", "consumerCare"] as const;
const dbOrThrow = async () => {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db as any;
};
const id = (prefix: string) => `${prefix}_${crypto.randomUUID()}`;
const hash = (value: string) => crypto.createHash("sha256").update(value).digest("hex");
const isHttps = (req: Request) => req.header("x-forwarded-proto") === "https" || req.protocol === "https";
const cookieOptions = (req: Request, maxAge?: number) => ({ httpOnly: true, secure: isHttps(req), sameSite: isHttps(req) ? "none" as const : "lax" as const, path: "/", ...(maxAge === undefined ? {} : { maxAge }) });
const publicUser = (auth: Auth) => ({ id: auth.user.id, email: auth.user.email, name: auth.user.name, role: auth.membership?.role ?? auth.user.role, orgId: auth.orgId, orgName: auth.org.name });
const errorBody = (code: string, message: string, fields?: unknown) => ({ error: { code, message, ...(fields ? { fields } : {}) } });
const fail = (res: Response, status: number, code: string, message: string, fields?: unknown) => res.status(status).json(errorBody(code, message, fields));
const parseOr400 = <T>(res: Response, schema: z.ZodType<T>, input: unknown): T | null => { const parsed = schema.safeParse(input); if (!parsed.success) { fail(res, 400, "VALIDATION_ERROR", "Request validation failed", parsed.error.flatten()); return null; } return parsed.data; };
const positiveInt = (fallback: number, max = 100) => z.coerce.number().int().min(1).max(max).default(fallback);

async function recordActivity(auth: Auth, text: string, type: string, metadata: Record<string, unknown> = {}) {
  const db = await dbOrThrow();
  await db.insert(sajjaActivity).values({ id: id("activity"), orgId: auth.orgId, userId: auth.user.id, text, type, metadata });
}
async function enqueue(auth: Auth, kind: string, payload: Record<string, unknown>) {
  const db = await dbOrThrow();
  await db.insert(sajjaJobs).values({ id: id("job"), orgId: auth.orgId, kind, payload, status: "queued", attempts: 0, availableAt: new Date() });
}
async function getAuth(req: AuthedRequest): Promise<Auth | null> {
  if (req.sajjaAuth) return req.sajjaAuth;
  const token = req.cookies?.[COOKIE] ?? parseCookie(req.headers.cookie ?? "")[COOKIE];
  if (!token) return null;
  const db = await dbOrThrow();
  const rows = await db.select({ session: sajjaSessions, user: sajjaUsers }).from(sajjaSessions).innerJoin(sajjaUsers, eq(sajjaSessions.userId, sajjaUsers.id)).where(eq(sajjaSessions.tokenHash, hash(token))).limit(1);
  const row = rows[0];
  if (!row || new Date(row.session.expiresAt).getTime() <= Date.now()) return null;
  const memberships = await db.select({ membership: sajjaMemberships, org: sajjaOrganizations }).from(sajjaMemberships).innerJoin(sajjaOrganizations, eq(sajjaMemberships.orgId, sajjaOrganizations.id)).where(eq(sajjaMemberships.userId, row.user.id)).limit(1);
  const membership = memberships[0]?.membership;
  const org = memberships[0]?.org;
  if (!membership || !org) return null;
  const auth = { user: row.user, membership, org, orgId: org.id };
  req.sajjaAuth = auth;
  if (new Date(row.session.expiresAt).getTime() - Date.now() < 3 * 86400000) await db.update(sajjaSessions).set({ expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000) }).where(eq(sajjaSessions.id, row.session.id));
  return auth;
}
async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) { try { if (!(await getAuth(req))) return fail(res, 401, "UNAUTHENTICATED", "Sign in required"); next(); } catch (error) { next(error); } }
function roleAllowed(auth: Auth, allowed: Role[]) { return auth.membership?.role === "platform_admin" || allowed.includes(auth.membership?.role); }
async function requireStore(auth: Auth, storeId: string) {
  const db = await dbOrThrow();
  const rows = await db.select().from(sajjaStores).where(and(eq(sajjaStores.id, storeId), eq(sajjaStores.orgId, auth.orgId))).limit(1);
  const store = rows[0];
  const permitted = auth.membership?.role === "platform_admin" || (Array.isArray(auth.membership?.storeIds) && auth.membership.storeIds.includes(storeId));
  return store && permitted ? store : null;
}
async function requireProduct(auth: Auth, productId: string) {
  const db = await dbOrThrow();
  const rows = await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.id, productId), eq(sajjaProducts.orgId, auth.orgId))).limit(1);
  const product = rows[0];
  if (!product || !(await requireStore(auth, product.storeId))) return null;
  return product;
}
async function allStoreIds(auth: Auth, storeId?: string) { if (storeId && storeId !== "all") return (await requireStore(auth, storeId)) ? [storeId] : []; return Array.isArray(auth.membership?.storeIds) ? auth.membership.storeIds : []; }
async function countFor(db: any, table: any, where: any) { const result = await db.select({ count: sql<number>`count(*)` }).from(table).where(where); return Number(result[0]?.count ?? 0); }
async function variantsFor(db: any, productId: string) { return db.select().from(sajjaVariants).where(eq(sajjaVariants.productId, productId)); }
async function productDto(db: any, product: any, related?: {variants:any[];suggestions:any[];fixes:any[];declaration:any}) {
  const variants = related ? related.variants : await variantsFor(db, product.id);
  const suggestions = related ? related.suggestions : await db.select().from(sajjaSuggestions).where(eq(sajjaSuggestions.productId, product.id));
  const fixes = related ? related.fixes : await db.select().from(sajjaFixes).where(eq(sajjaFixes.productId, product.id));
  const declaration = related ? related.declaration : (await db.select().from(sajjaDeclarations).where(eq(sajjaDeclarations.productId, product.id)).limit(1))[0];
  const scored = scoreProduct({ ...product, variants });
  return { id: product.id, storeId: product.storeId, title: product.title, sku: variants[0]?.sku ?? "", category: product.category, image: product.image, price: product.price, stock: product.stock, score: scored.score, blocking: scored.blocking, status: scored.blocking ? "blocking" : scored.score >= 85 ? "ready" : "review", material: product.material, color: product.color, size: product.size, description: product.description, origin: product.origin, suggestions: suggestions.map((s: any) => ({ id: s.id, field: s.field, value: s.value, source: s.source, confidence: s.confidence / 100, evidence: s.evidence, status: s.status })), checks: scored.checks, variants: variants.map((v: any) => ({ id: v.id, sku: v.sku, gtin: v.gtin, price: v.price, stock: v.stock, options: v.options, image: v.image })), declarations: declaration?.fields ?? product.declarations ?? {}, fixes: fixes.map((f: any) => ({ id: f.id, field: f.field, before: f.beforeValue, after: f.afterValue, source: f.source, status: f.status })) };
}
async function productsDto(db:any, products:any[]) {
  if (!products.length) return [];
  const ids=products.map(p=>p.id);
  const [variants,suggestions,fixes,declarations]=await Promise.all([
    db.select().from(sajjaVariants).where(inArray(sajjaVariants.productId,ids)),
    db.select().from(sajjaSuggestions).where(inArray(sajjaSuggestions.productId,ids)),
    db.select().from(sajjaFixes).where(inArray(sajjaFixes.productId,ids)),
    db.select().from(sajjaDeclarations).where(inArray(sajjaDeclarations.productId,ids))
  ]);
  const group=(rows:any[])=>{const map=new Map<string,any[]>();for(const row of rows){const list=map.get(row.productId)??[];list.push(row);map.set(row.productId,list);}return map;};
  const vg=group(variants),sg=group(suggestions),fg=group(fixes),dg=group(declarations);
  return Promise.all(products.map(product=>productDto(db,product,{variants:vg.get(product.id)??[],suggestions:sg.get(product.id)??[],fixes:fg.get(product.id)??[],declaration:dg.get(product.id)?.[0]})));
}
async function storeDto(auth: Auth, store: any) {
  const db = await dbOrThrow();
  const products = await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.storeId, store.id), eq(sajjaProducts.orgId, auth.orgId)));
  const productIds = products.map((p: any) => p.id);
  const variants = productIds.length ? await db.select().from(sajjaVariants).where(inArray(sajjaVariants.productId, productIds)) : [];
  let totalScore = 0, ready = 0, blocking = 0;
  for (const product of products) { const productVariants = variants.filter((v: any) => v.productId === product.id); const result = scoreProduct({ ...product, variants: productVariants }); totalScore += result.score; ready += result.score >= 85 && !result.blocking ? 1 : 0; blocking += result.blocking ? 1 : 0; }
  const imports = await db.select().from(sajjaImports).where(eq(sajjaImports.storeId, store.id)).orderBy(desc(sajjaImports.createdAt)).limit(1);
  return { id: store.id, name: store.name, platform: store.platform, location: store.location, productCount: products.length, variantCount: variants.length, score: products.length ? Math.round(totalScore / products.length) : 0, readyCount: ready, blockingCount: blocking, lastImport: imports[0]?.createdAt ?? store.updatedAt };
}

const loginSchema = z.object({ email: z.string().email().max(320), password: z.string().min(10).max(200) });
const storeSchema = z.object({ name: z.string().trim().min(2).max(255), platform: z.enum(["shopify", "woocommerce", "other"]), url: z.string().url().max(500).optional() });
const patchProductSchema = z.object({ field: z.string().trim().min(1).max(80), value: z.union([z.string(), z.number(), z.null()]) });
const bulkSchema = z.object({ ids: z.array(z.string().min(1)).min(1).max(500), field: z.string().trim().min(1).max(80), value: z.union([z.string(), z.number(), z.null()]) });
const declarationSchema = z.object({ fields: z.record(z.string(), z.string().max(500)).default({}) });
const feedSchema = z.object({ storeId: z.string().min(1), profile: z.enum(["google_merchant","openai_product_feed","product_json_ld","shopify_csv","woocommerce_csv"]) });
const agentTestSchema = z.object({ storeId: z.string().min(1), query: z.string().trim().min(2).max(500), agent: z.string().min(2).max(80) });

export function registerSajjaApi(app: Express) {
  const router = Router();
  router.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Built-By", "mydesignnexus");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });
  router.get("/public/demo", async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const db = await dbOrThrow();
      const stores = await db.select().from(sajjaStores).where(sql`${sajjaStores.deletedAt} IS NULL`);
      const publicStores = stores.filter((store: any) => store.orgId === "org_nandi_commerce").map((store: any) => ({ id: store.id, name: store.name, platform: store.platform, location: store.location }));
      const allProducts = await db.select().from(sajjaProducts).where(eq(sajjaProducts.orgId, "org_nandi_commerce"));
      const allVariants = allProducts.length ? await db.select().from(sajjaVariants).where(inArray(sajjaVariants.productId, allProducts.map((p: any) => p.id))) : [];
      const scored = allProducts.map((product: any) => scoreProduct({ ...product, variants: allVariants.filter((variant: any) => variant.productId === product.id) }));
      const suggestions = await countFor(db, sajjaSuggestions, and(eq(sajjaSuggestions.orgId, "org_nandi_commerce"), eq(sajjaSuggestions.status, "suggested")));
      const stats = { products: allProducts.length, variants: allVariants.length, score: allProducts.length ? Math.round(scored.reduce((sum: number, item: any) => sum + item.score, 0) / allProducts.length) : 0, ready: scored.filter((item: any) => item.score >= 85 && !item.blocking).length, blocking: scored.filter((item: any) => item.blocking).length, suggestions, improvement: 0 };
      const products = await productsDto(db, allProducts.slice(0,12));
      res.json({ stores: publicStores, stats, products });
    } catch (e) { next(e); }
  });

  router.post("/auth/login", async (req: Request, res: Response, next: NextFunction) => { try { const input = parseOr400(res, loginSchema, req.body); if (!input) return; const db = await dbOrThrow(); const rows = await db.select().from(sajjaUsers).where(eq(sajjaUsers.email, input.email.toLowerCase())).limit(1); const user = rows[0]; if (!user) return fail(res, 401, "INVALID_CREDENTIALS", "Email or password is incorrect"); if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) return fail(res, 423, "ACCOUNT_LOCKED", "Too many failed attempts; try again later"); const valid = await bcrypt.compare(input.password, user.passwordHash); if (!valid) { const failed = user.failedLogins + 1; await db.update(sajjaUsers).set({ failedLogins: failed >= 5 ? 0 : failed, lockedUntil: failed >= 5 ? new Date(Date.now() + 15 * 60000) : null }).where(eq(sajjaUsers.id, user.id)); return fail(res, failed >= 5 ? 423 : 401, failed >= 5 ? "ACCOUNT_LOCKED" : "INVALID_CREDENTIALS", failed >= 5 ? "Too many failed attempts; try again later" : "Email or password is incorrect"); } await db.update(sajjaUsers).set({ failedLogins: 0, lockedUntil: null }).where(eq(sajjaUsers.id, user.id)); const memberships = await db.select({ membership: sajjaMemberships, org: sajjaOrganizations }).from(sajjaMemberships).innerJoin(sajjaOrganizations, eq(sajjaMemberships.orgId, sajjaOrganizations.id)).where(eq(sajjaMemberships.userId, user.id)).limit(1); const first = memberships[0]; if (!first) return fail(res, 403, "NO_WORKSPACE", "No workspace is assigned to this account"); const token = crypto.randomBytes(32).toString("hex"); await db.insert(sajjaSessions).values({ id: id("session"), userId: user.id, tokenHash: hash(token), expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000) }); const auth = { user, membership: first.membership, org: first.org, orgId: first.org.id }; res.setHeader("Set-Cookie", serializeCookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_DAYS * 86400 })); res.json({ user: publicUser(auth) }); } catch (e) { next(e); } });
  router.post("/auth/signup", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = parseOr400(res, z.object({ name: z.string().trim().min(2).max(255), email: z.string().email().max(320), password: z.string().min(10).regex(/[A-Za-z]/).regex(/[0-9]/) }), req.body);
      if (!input) return;
      const db = await dbOrThrow();
      const email = input.email.toLowerCase();
      if ((await db.select().from(sajjaUsers).where(eq(sajjaUsers.email, email)).limit(1)).length) return fail(res, 409, "EMAIL_EXISTS", "An account already exists for this email");
      const orgId = id("org");
      const userId = id("user");
      const membershipId = id("membership");
      const org = { id: orgId, kind: "agency" as const, name: `${input.name}'s workspace`, settings: { demoMode: process.env.DEMO_MODE !== "false", plan: "Demo plan, no billing", country: "IN" }, watermarkOn: true, skusUsed: 0 };
      const user = { id: userId, email, name: input.name, passwordHash: await bcrypt.hash(input.password, 12), role: "owner" as const, failedLogins: 0, lockedUntil: null, theme: "light" as const };
      await db.insert(sajjaOrganizations).values(org);
      await db.insert(sajjaUsers).values(user);
      await db.insert(sajjaMemberships).values({ id: membershipId, userId, orgId, role: "owner", storeIds: [] });
      const token = crypto.randomBytes(32).toString("hex");
      await db.insert(sajjaSessions).values({ id: id("session"), userId, tokenHash: hash(token), expiresAt: new Date(Date.now() + SESSION_DAYS * 86400000) });
      const auth = { user, membership: { role: "owner" }, org, orgId };
      res.setHeader("Set-Cookie", serializeCookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_DAYS * 86400 }));
      res.status(201).json({ user: publicUser(auth) });
    } catch (e) { next(e); }
  });

  router.get("/auth/me", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = await getAuth(req); if (!auth) return fail(res, 401, "UNAUTHENTICATED", "Sign in required"); res.json({ user: publicUser(auth) }); } catch (e) { next(e); } });
  router.post("/auth/logout", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const token = req.cookies?.[COOKIE] ?? parseCookie(req.headers.cookie ?? "")[COOKIE]; const db = await dbOrThrow(); if (token) await db.delete(sajjaSessions).where(eq(sajjaSessions.tokenHash, hash(token))); res.setHeader("Set-Cookie", serializeCookie(COOKIE, "", { ...cookieOptions(req), maxAge: 0 })); res.json({ success: true }); } catch (e) { next(e); } });
  router.post("/auth/forgot-password", async (req: Request, res: Response, next: NextFunction) => { try { const input = parseOr400(res, z.object({ email: z.string().email() }), req.body); if (!input) return; const db = await dbOrThrow(); const user = (await db.select().from(sajjaUsers).where(eq(sajjaUsers.email, input.email.toLowerCase())).limit(1))[0]; if (!user) return res.json({ success: true, message: "If the account exists, a demo reset link was placed in the outbox." }); const raw = crypto.randomBytes(32).toString("hex"); await db.insert(sajjaPasswordResets).values({ id: id("reset"), userId: user.id, tokenHash: hash(raw), expiresAt: new Date(Date.now() + 30 * 60000) }); await db.insert(sajjaOutbox).values({ id: id("outbox"), orgId: null, kind: "password_reset", recipient: user.email, payload: { demoLink: `/reset-password/${raw}`, message: "Demo mode: this link would be emailed." } }); res.json({ success: true, ...(process.env.DEMO_MODE === "true" ? { demoLink: `/reset-password/${raw}`, message: "Demo mode: this link would be emailed." } : {}) }); } catch (e) { next(e); } });
  router.post("/auth/reset-password", async (req: Request, res: Response, next: NextFunction) => { try { const input = parseOr400(res, z.object({ token: z.string().min(32), password: z.string().min(10).regex(/[A-Za-z]/).regex(/[0-9]/) }), req.body); if (!input) return; const db = await dbOrThrow(); const row = (await db.select().from(sajjaPasswordResets).where(eq(sajjaPasswordResets.tokenHash, hash(input.token))).limit(1))[0]; if (!row || row.usedAt || new Date(row.expiresAt).getTime() < Date.now()) return fail(res, 400, "RESET_INVALID", "Reset link is invalid or expired"); await db.update(sajjaUsers).set({ passwordHash: await bcrypt.hash(input.password, 12) }).where(eq(sajjaUsers.id, row.userId)); await db.update(sajjaPasswordResets).set({ usedAt: new Date() }).where(eq(sajjaPasswordResets.id, row.id)); res.json({ success: true }); } catch (e) { next(e); } });

  router.use((req: Request, res: Response, next: NextFunction) => {
    const publicMutation = req.path.startsWith("/auth/");
    if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method) && !publicMutation && req.header("X-Requested-With") !== "XMLHttpRequest") return fail(res, 400, "CSRF_HEADER_REQUIRED", "Write requests require X-Requested-With: XMLHttpRequest");
    next();
  });
  router.use(requireAuth);
  router.get("/stores", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const ids = await allStoreIds(auth); const db = await dbOrThrow(); const stores = ids.length ? await db.select().from(sajjaStores).where(inArray(sajjaStores.id, ids)) : []; res.json({ stores: await Promise.all(stores.map((s: any) => storeDto(auth, s))) }); } catch (e) { next(e); } });
  router.post("/stores", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner"])) return fail(res, 403, "FORBIDDEN", "Only an owner can add stores"); const input = parseOr400(res, storeSchema, req.body); if (!input) return; const db = await dbOrThrow(); const store = { id: id("store"), orgId: auth.orgId, name: input.name, platform: input.platform, storefrontUrl: input.url ?? null, location: "India", currency: "INR", connection: "csv", defaultPolicies: {}, deletedAt: null }; await db.insert(sajjaStores).values(store); const membership = await db.select().from(sajjaMemberships).where(and(eq(sajjaMemberships.userId, auth.user.id), eq(sajjaMemberships.orgId, auth.orgId))).limit(1); await db.update(sajjaMemberships).set({ storeIds: [...new Set([...(membership[0]?.storeIds ?? []), store.id])] }).where(eq(sajjaMemberships.id, membership[0]?.id ?? "")); await recordActivity(auth, `Added store ${input.name}`, "store", { storeId: store.id }); res.status(201).json({ store: await storeDto(auth, store) }); } catch (e) { next(e); } });
  router.get("/dashboard", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const storeId = z.string().optional().parse(req.query.storeId); const ids = await allStoreIds(auth, storeId); if (storeId && storeId !== "all" && !ids.length) return fail(res, 404, "NOT_FOUND", "Store not found"); const db = await dbOrThrow(); const products = ids.length ? await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.orgId, auth.orgId), inArray(sajjaProducts.storeId, ids))) : []; const productIds = products.map((p: any) => p.id); const variants = productIds.length ? await db.select().from(sajjaVariants).where(inArray(sajjaVariants.productId, productIds)) : []; const scored = products.map((p: any) => scoreProduct({ ...p, variants: variants.filter((v: any) => v.productId === p.id) })); const suggestions = productIds.length ? await countFor(db, sajjaSuggestions, and(eq(sajjaSuggestions.orgId, auth.orgId), eq(sajjaSuggestions.status, "suggested"), inArray(sajjaSuggestions.productId, productIds))) : 0; const activity = await db.select().from(sajjaActivity).where(eq(sajjaActivity.orgId, auth.orgId)).orderBy(desc(sajjaActivity.createdAt)).limit(10); const stores = await Promise.all((await db.select().from(sajjaStores).where(inArray(sajjaStores.id, ids))).map((s: any) => storeDto(auth, s))); const avg = products.length ? Math.round(scored.reduce((s: number, p: any) => s + p.score, 0) / products.length) : 0; const dates = [{ date: new Date().toISOString().slice(0, 10), score: avg, ready: scored.filter((p: any) => p.score >= 85 && !p.blocking).length }]; const issueDefs = [{ key: "offer", title: "Missing offer details", description: "Price and stock are required before a product enters a feed.", count: scored.filter((p: any) => p.checks.find((c: any) => c.key === "offer")?.status === "blocking").length, severity: "blocking" }, { key: "images", title: "Missing product image", description: "Add an image so agents can understand the product.", count: scored.filter((p: any) => p.checks.find((c: any) => c.key === "images")?.status === "blocking").length, severity: "blocking" }, { key: "attributes", title: "Attributes need review", description: "Structure colour, material, size, or quantity from imported evidence.", count: scored.filter((p: any) => p.checks.find((c: any) => c.key === "attributes")?.status !== "pass").length, severity: "warning" }]; res.json({ stats: { products: products.length, variants: variants.length, score: avg, ready: scored.filter((p: any) => p.score >= 85 && !p.blocking).length, blocking: scored.filter((p: any) => p.blocking).length, suggestions, improvement: 0 }, stores, issues: issueDefs, activity: activity.map((a: any) => ({ id: a.id, text: a.text, type: a.type, createdAt: a.createdAt })), trend: dates.map((point: any) => ({ ...point, ready: products.length ? Math.round((point.ready / products.length) * 100) : 0 })), products: await productsDto(db, products.slice(0,10)) }); } catch (e) { next(e); } });

  router.get("/products", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const query = z.object({ storeId: z.string().optional(), search: z.string().optional(), category: z.string().optional(), status: z.string().optional(), page: positiveInt(1, 10000) }).parse(req.query); const ids = await allStoreIds(auth, query.storeId); if (query.storeId && query.storeId !== "all" && !ids.length) return fail(res, 404, "NOT_FOUND", "Store not found"); const db = await dbOrThrow(); let products = ids.length ? await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.orgId, auth.orgId), inArray(sajjaProducts.storeId, ids))) : []; if (query.search) { const search = query.search.toLowerCase(); products = products.filter((p: any) => `${p.title} ${p.handle} ${p.externalId}`.toLowerCase().includes(search)); } if (query.category) products = products.filter((p: any) => p.category === query.category); const dtos = await productsDto(db, products); const filtered = query.status ? dtos.filter((p: any) => p.status === query.status || (query.status === "blocking" && p.blocking)) : dtos; const pageSize = 50; res.json({ products: filtered.slice((query.page - 1) * pageSize, query.page * pageSize), total: filtered.length }); } catch (e) { next(e); } });
  router.get("/products/:id", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const product = await requireProduct(auth, req.params.id); if (!product) return fail(res, 404, "NOT_FOUND", "Product not found"); res.json({ product: await productDto(await dbOrThrow(), product) }); } catch (e) { next(e); } });
  router.patch("/products/:id", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot edit products"); const product = await requireProduct(auth, req.params.id); if (!product) return fail(res, 404, "NOT_FOUND", "Product not found"); const input = parseOr400(res, patchProductSchema, req.body); if (!input) return; if (!EDITABLE_FIELDS.has(input.field)) return fail(res, 400, "FIELD_NOT_EDITABLE", "This field is not editable"); if (input.field === "origin" && !roleAllowed(auth,["owner","compliance_reviewer"])) return fail(res,403,"DECLARATION_PERMISSION_REQUIRED","Only an owner or compliance reviewer can provide legal origin"); if (input.field === "price" && !roleAllowed(auth, ["owner"])) return fail(res, 403, "PRICE_APPROVAL_REQUIRED", "Only an owner can change price"); const db = await dbOrThrow(); const before = (product as any)[input.field]; const value = input.field === "price" || input.field === "stock" ? (input.value === null ? null : Number(input.value)) : input.value; await db.update(sajjaProducts).set({ [input.field]: value } as any).where(eq(sajjaProducts.id, product.id)); await db.insert(sajjaFixes).values({ id: id("fix"), orgId: auth.orgId, productId: product.id, field: input.field, beforeValue: before == null ? null : String(before), afterValue: value == null ? "" : String(value), source: "person", status: input.field === "price" ? "approved" : "draft", approvedBy: auth.user.id }); await recordActivity(auth, `Updated ${input.field} on ${product.title}`, "product", { productId: product.id, before, after: value }); res.json({ product: await productDto(db, { ...product, [input.field]: value }) }); } catch (e) { next(e); } });
  router.post("/products/:id/extract", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot extract suggestions"); const product = await requireProduct(auth, req.params.id); if (!product) return fail(res, 404, "NOT_FOUND", "Product not found"); const db = await dbOrThrow(); const suggestions = extractSuggestions(`${product.title} ${product.description}`, product.category); const existing = await db.select().from(sajjaSuggestions).where(eq(sajjaSuggestions.productId, product.id)); const fresh = suggestions.filter(s => !existing.some((e: any) => e.field === s.field && e.value.toLowerCase() === s.value.toLowerCase())).map(s => ({ id: id("suggestion"), orgId: auth.orgId, productId: product.id, ...s })); if (fresh.length) await db.insert(sajjaSuggestions).values(fresh); await enqueue(auth, "extraction", { productId: product.id }); await recordActivity(auth, `Extracted evidence-backed suggestions for ${product.title}`, "extraction", { productId: product.id, count: fresh.length }); res.json({ product: await productDto(db, product), suggestions: fresh.map(s => ({ ...s, confidence: s.confidence / 100 })) }); } catch (e) { next(e); } });
  router.post("/suggestions/:id", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot review suggestions"); const action = parseOr400(res, z.object({ action: z.enum(["accept", "reject"]) }), req.body); if (!action) return; const db = await dbOrThrow(); const rows = await db.select().from(sajjaSuggestions).where(and(eq(sajjaSuggestions.id, req.params.id), eq(sajjaSuggestions.orgId, auth.orgId))).limit(1); const suggestion = rows[0]; if (!suggestion || !(await requireProduct(auth, suggestion.productId))) return fail(res, 404, "NOT_FOUND", "Suggestion not found"); if (action.action === "accept") { if (!EDITABLE_FIELDS.has(suggestion.field)) return fail(res, 400, "FIELD_NOT_EDITABLE", "This suggestion is evidence for a field that needs a dedicated review step"); await db.update(sajjaProducts).set({ [suggestion.field]: suggestion.value } as any).where(eq(sajjaProducts.id, suggestion.productId)); await db.insert(sajjaFixes).values({ id: id("fix"), orgId: auth.orgId, productId: suggestion.productId, field: suggestion.field, beforeValue: null, afterValue: suggestion.value, source: "suggestion", status: "approved", approvedBy: auth.user.id }); } await db.update(sajjaSuggestions).set({ status: action.action === "accept" ? "accepted" : "rejected" }).where(eq(sajjaSuggestions.id, suggestion.id)); await recordActivity(auth, `${action.action === "accept" ? "Accepted" : "Rejected"} a ${suggestion.field} suggestion`, "suggestion", { suggestionId: suggestion.id }); res.json({ success: true, product: await productDto(db, (await requireProduct(auth, suggestion.productId))!) }); } catch (e) { next(e); } });
  router.post("/bulk", async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const auth = req.sajjaAuth!;
      if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot bulk edit");
      const input = parseOr400(res, bulkSchema, req.body);
      if (!input) return;
      if (!EDITABLE_FIELDS.has(input.field)) return fail(res, 400, "FIELD_NOT_EDITABLE", "This field is not editable"); if (input.field === "origin" && !roleAllowed(auth,["owner","compliance_reviewer"])) return fail(res,403,"DECLARATION_PERMISSION_REQUIRED","Only an owner or compliance reviewer can provide legal origin");
      if (input.field === "price" && !roleAllowed(auth, ["owner"])) return fail(res, 403, "PRICE_APPROVAL_REQUIRED", "Only an owner can change price");
      const db = await dbOrThrow();
      const scopedProducts = await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.orgId, auth.orgId), inArray(sajjaProducts.id, input.ids)));
      const allPermitted = scopedProducts.length === input.ids.length && scopedProducts.every((product: any) => Array.isArray(auth.membership?.storeIds) && auth.membership.storeIds.includes(product.storeId));
      if (!allPermitted) return fail(res, 404, "NOT_FOUND", "One or more products are outside the current workspace");
      const batchId = id("batch");
      const changes: Array<Record<string, unknown>> = [];
      await db.transaction(async (tx: any) => {
        for (const product of scopedProducts) {
          const before = product[input.field];
          const value = input.field === "price" || input.field === "stock" ? (input.value === null ? null : Number(input.value)) : input.value;
          await tx.update(sajjaProducts).set({ [input.field]: value } as any).where(eq(sajjaProducts.id, product.id));
          changes.push({ productId: product.id, field: input.field, before, after: value });
          await tx.insert(sajjaFixes).values({ id: id("fix"), orgId: auth.orgId, productId: product.id, field: input.field, beforeValue: before == null ? null : String(before), afterValue: value == null ? "" : String(value), source: "bulk_edit", status: "approved", approvedBy: auth.user.id, batchId });
        }
        await tx.insert(sajjaEditBatches).values({ id: batchId, orgId: auth.orgId, userId: auth.user.id, description: `Bulk update ${input.field}`, changes });
      });
      await recordActivity(auth, `Bulk updated ${changes.length} products`, "bulk", { batchId, field: input.field });
      res.json({ batchId, updated: changes.length, products: await Promise.all(scopedProducts.slice(0, 100).map((product: any) => productDto(db, { ...product, [input.field]: input.field === "price" || input.field === "stock" ? (input.value === null ? null : Number(input.value)) : input.value }))) });
    } catch (e) { next(e); }
  });
  router.post("/bulk/undo", async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const auth = req.sajjaAuth!;
      if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot undo edits");
      const input = parseOr400(res, z.object({ batchId: z.string().min(1) }), req.body);
      if (!input) return;
      const db = await dbOrThrow();
      const batch = (await db.select().from(sajjaEditBatches).where(and(eq(sajjaEditBatches.id, input.batchId), eq(sajjaEditBatches.orgId, auth.orgId))).limit(1))[0];
      if (!batch || batch.undoneAt) return fail(res, 404, "NOT_FOUND", "Edit batch not found or already undone");
      const changes = batch.changes as Array<any>;
      for (const change of changes) if (!(await requireProduct(auth, change.productId))) return fail(res, 404, "NOT_FOUND", "An edited product is outside the current workspace");
      await db.transaction(async (tx: any) => {
        for (const change of changes) await tx.update(sajjaProducts).set({ [change.field]: change.before } as any).where(and(eq(sajjaProducts.id, change.productId), eq(sajjaProducts.orgId, auth.orgId)));
        await tx.update(sajjaEditBatches).set({ undoneAt: new Date() }).where(and(eq(sajjaEditBatches.id, batch.id), eq(sajjaEditBatches.orgId, auth.orgId)));
      });
      await recordActivity(auth, "Undid a bulk edit", "bulk_undo", { batchId: batch.id });
      res.json({ success: true, batchId: batch.id });
    } catch (e) { next(e); }
  });

  router.post("/declarations/:id", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "compliance_reviewer"])) return fail(res, 403, "FORBIDDEN", "Only an owner or compliance reviewer can accept declarations"); const input = parseOr400(res, declarationSchema, req.body); if (!input) return; const product = await requireProduct(auth, req.params.id); if (!product) return fail(res, 404, "NOT_FOUND", "Product not found"); const emptyField = Object.entries(input.fields).find(([, value]) => !value.trim()); if (emptyField) return fail(res, 400, "DECLARATION_INCOMPLETE", "Accepted legal declarations cannot contain empty values"); const missing = product.category === "packaged-food" ? DECLARATION_FIELDS.filter(field => !input.fields[field]?.trim()) : []; if (missing.length) return fail(res, 400, "DECLARATION_INCOMPLETE", `Missing mandatory declaration fields: ${missing.join(", ")}`); const db = await dbOrThrow(); const existing = (await db.select().from(sajjaDeclarations).where(eq(sajjaDeclarations.productId, product.id)).limit(1))[0]; const fields = input.fields; if (existing) await db.update(sajjaDeclarations).set({ fields, acceptedBy: auth.user.id, acceptedAt: new Date() }).where(eq(sajjaDeclarations.id, existing.id)); else await db.insert(sajjaDeclarations).values({ id: id("declaration"), orgId: auth.orgId, productId: product.id, fields, acceptedBy: auth.user.id, acceptedAt: new Date() }); await db.update(sajjaProducts).set({ declarations: fields, origin: fields.countryOfOrigin ?? product.origin }).where(eq(sajjaProducts.id, product.id)); await recordActivity(auth, "Accepted product declarations", "declaration", { productId: product.id }); res.json({ product: await productDto(db, { ...product, declarations: fields, origin:fields.countryOfOrigin ?? product.origin }) }); } catch (e) { next(e); } });

  router.get("/feeds", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const storeId = z.string().optional().parse(req.query.storeId); const ids = await allStoreIds(auth, storeId); const db = await dbOrThrow(); const feeds = ids.length ? await db.select().from(sajjaFeedVersions).where(and(eq(sajjaFeedVersions.orgId, auth.orgId), inArray(sajjaFeedVersions.storeId, ids))).orderBy(desc(sajjaFeedVersions.createdAt)) : []; res.json({ feeds: feeds.map((f: any) => ({ id: f.id, name: f.name, profile: f.profile, items: f.items, errors: f.errors, warnings: f.warnings, status: f.status, createdAt: f.createdAt })) }); } catch (e) { next(e); } });
  router.post("/feeds", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot generate feeds"); const input = parseOr400(res, feedSchema, req.body); if (!input) return; const store = await requireStore(auth, input.storeId); if (!store) return fail(res, 404, "NOT_FOUND", "Store not found"); const db = await dbOrThrow(); const products = await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.storeId, store.id), eq(sajjaProducts.orgId, auth.orgId))); const rows: any[] = []; const errors: any[] = []; const hydrated = await productsDto(db, products); for (const dto of hydrated) { const product=products.find((p:any)=>p.id===dto.id)!; const variants=dto.variants; if (!feedItemAllowed({ ...product, variants })) { errors.push({ productId: product.id, reason: "blocking_issue" }); continue; } rows.push({ id: product.id, title: product.title, description: product.description, link: `${store.storefrontUrl ?? "https://demo.invalid"}/products/${product.handle}`, image_link: product.image, availability: product.stock > 0 ? "in_stock" : "out_of_stock", price: `${product.price ?? 0} INR`, brand: product.brand, category: product.category, color: product.color, size: product.size, material: product.material, sku: dto.sku }); } const payload = input.profile.includes("json") || input.profile.includes("openai") ? JSON.stringify(rows, null, 2) : [Object.keys(rows[0] ?? { id: "", title: "" }).join(","), ...rows.map(row => Object.values(row).map(escapeCsvCell).join(","))].join("\n"); const feed = { id: id("feed"), orgId: auth.orgId, storeId: store.id, name: input.profile.replaceAll("_", " "), profile: input.profile, profileVersion: "2026-01", items: rows.length, errors, warnings: [{ code: "spec_review", message: "Check the current publisher specification before submitting." }], status: errors.length ? "warning" : "ready", payload }; await db.insert(sajjaFeedVersions).values(feed); await enqueue(auth, "feed", { feedId: feed.id }); await recordActivity(auth, `Generated ${input.profile} feed`, "feed", { feedId: feed.id, items: rows.length, excluded: errors.length }); res.status(201).json({ feed: { id: feed.id, name: feed.name, profile: feed.profile, items: feed.items, errors: feed.errors, warnings: feed.warnings, status: feed.status, createdAt: new Date() } }); } catch (e) { next(e); } });
  router.get("/feeds/:id/download", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const db = await dbOrThrow(); const feed = (await db.select().from(sajjaFeedVersions).where(and(eq(sajjaFeedVersions.id, req.params.id), eq(sajjaFeedVersions.orgId, auth.orgId))).limit(1))[0]; if (!feed || !(await requireStore(auth, feed.storeId))) return fail(res, 404, "NOT_FOUND", "Feed not found"); res.type(feed.profile.includes("json") || feed.profile.includes("openai") ? "application/json" : "text/csv").setHeader("Content-Disposition", `attachment; filename="${feed.profile}-${feed.id}.data"`).send(feed.payload); } catch (e) { next(e); } });
  router.post("/feeds/:id/sync", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot sync feeds"); const db = await dbOrThrow(); const feed = (await db.select().from(sajjaFeedVersions).where(and(eq(sajjaFeedVersions.id, req.params.id), eq(sajjaFeedVersions.orgId, auth.orgId))).limit(1))[0]; if (!feed || !(await requireStore(auth, feed.storeId))) return fail(res, 404, "NOT_FOUND", "Feed not found"); await db.update(sajjaFeedVersions).set({ status: "synced" }).where(eq(sajjaFeedVersions.id, feed.id)); await recordActivity(auth, `Simulated sync for ${feed.name}`, "feed_sync", { feedId: feed.id, simulated: true }); res.json({ success: true, simulated: true, feedId: feed.id }); } catch (e) { next(e); } });

  router.get("/agent-tests", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const storeId = z.string().optional().parse(req.query.storeId); const ids = await allStoreIds(auth, storeId); const db = await dbOrThrow(); const tests = ids.length ? await db.select().from(sajjaAgentTests).where(and(eq(sajjaAgentTests.orgId, auth.orgId), inArray(sajjaAgentTests.storeId, ids))).orderBy(desc(sajjaAgentTests.createdAt)) : []; res.json({ tests }); } catch (e) { next(e); } });
  router.post("/agent-tests", async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const auth = req.sajjaAuth!;
      if (!roleAllowed(auth, ["owner", "catalog_editor", "compliance_reviewer", "viewer"])) return fail(res, 403, "FORBIDDEN", "Your role cannot run agent tests");
      const input = parseOr400(res, agentTestSchema, req.body);
      if (!input) return;
      const store = await requireStore(auth, input.storeId);
      if (!store) return fail(res, 404, "NOT_FOUND", "Store not found");
      const db = await dbOrThrow();
      const queryLower = input.query.toLowerCase();
      const priceCap = Number(queryLower.match(/(?:under|below)\s*₹?\s*(\d+)/)?.[1] ?? 0);
      const size = queryLower.match(/\b(xxs|xs|s|m|l|xl|xxl|small|medium|large)\b/)?.[1];
      const colors = ["indigo", "mustard", "pink", "blue", "black", "white", "red", "green"];
      const color = colors.find(value => queryLower.includes(value));
      const materials = ["cotton", "khadi", "silk", "linen", "pepper", "coffee", "spice"];
      const material = materials.find(value => queryLower.includes(value));
      const allProducts = await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.storeId, store.id), eq(sajjaProducts.orgId, auth.orgId)));
      const filtered = allProducts.filter((product: any) => (!priceCap || (product.price ?? Infinity) <= priceCap) && (!size || String(product.size ?? "").toLowerCase() === size || String(product.title).toLowerCase().includes(size)) && (!color || String(product.color ?? product.title).toLowerCase().includes(color)) && (!material || String(product.material ?? product.title).toLowerCase().includes(material)));
      const candidates = (filtered.length ? filtered : allProducts).slice(0, 20);
      const picks = (await Promise.all(candidates.map(async (product: any) => { const dto = await productDto(db, product); return { title: product.title, score: dto.score, reason: dto.blocking ? "Blocking issue keeps this out of a feed" : "Current structured offer and category match", image: product.image, price: product.price }; }))).sort((a: any, b: any) => b.score - a.score).slice(0, 5);
      const test = { id: id("agent_test"), orgId: auth.orgId, storeId: store.id, query: input.query, agent: input.agent, simulated: true, picks, before: [], after: picks };
      await db.insert(sajjaAgentTests).values(test);
      await enqueue(auth, "agent_test", { testId: test.id });
      await recordActivity(auth, `Ran simulated ${input.agent} agent test`, "agent_test", { testId: test.id });
      res.status(201).json({ test });
    } catch (e) { next(e); }
  });

  router.get("/exports", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const ids = await allStoreIds(auth, z.string().optional().parse(req.query.storeId)); const db = await dbOrThrow(); const fixes = ids.length ? await db.select().from(sajjaFixes).where(and(eq(sajjaFixes.orgId, auth.orgId), inArray(sajjaFixes.status, ["approved", "exported", "verified"]))) : []; res.json({ exports: fixes.filter((f: any) => ids.includes((f as any).storeId ?? "") || ids.length > 0).map((f: any) => ({ id: f.id, productId: f.productId, field: f.field, status: f.status, createdAt: f.createdAt })) }); } catch (e) { next(e); } });
  router.get("/exports/download", async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const auth = req.sajjaAuth!;
      if (!roleAllowed(auth, ["owner", "catalog_editor", "compliance_reviewer", "viewer"])) return fail(res, 403, "FORBIDDEN", "Your role cannot export");
      const query = z.object({ storeId: z.string().min(1), platform: z.enum(["shopify", "woocommerce"]).default("shopify") }).parse(req.query);
      const store = await requireStore(auth, query.storeId);
      if (!store) return fail(res, 404, "NOT_FOUND", "Store not found");
      const db = await dbOrThrow();
      const products = await db.select().from(sajjaProducts).where(and(eq(sajjaProducts.storeId, store.id), eq(sajjaProducts.orgId, auth.orgId)));
      const productIds = products.map((p: any) => p.id);
      const allFixes = productIds.length ? await db.select().from(sajjaFixes).where(and(eq(sajjaFixes.orgId, auth.orgId), inArray(sajjaFixes.productId, productIds))) : [];
      const approved = new Set(["approved", "exported", "verified"]);
      const effectiveProducts = products.map((product: any) => {
        const fixes = allFixes.filter((fix: any) => fix.productId === product.id).sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        const fields = [...new Set(fixes.map((fix: any) => String(fix.field)))] as string[];
        const row = { ...product };
        for (const field of fields) { for (const fix of [...fixes].reverse().filter((item: any) => item.field === field)) row[field] = fix.beforeValue; for (const fix of fixes.filter((item: any) => item.field === field && approved.has(item.status))) row[field] = fix.afterValue; }
        return row;
      });
      const headers = query.platform === "shopify" ? ["Handle", "Title", "Body (HTML)", "Variant SKU", "Variant Price", "Variant Inventory Qty", "Image Src"] : ["ID", "Name", "Description", "SKU", "Regular price", "Stock", "Images"];
      const lines = [headers.map(escapeCsvCell).join(",")];
      const exportVariants = productIds.length ? await db.select().from(sajjaVariants).where(inArray(sajjaVariants.productId,productIds)) : []; for (const product of effectiveProducts) { const variants = exportVariants.filter((v:any)=>v.productId===product.id); for (const variant of variants) lines.push([product.handle, product.title, product.description, variant.sku, variant.price, variant.stock, variant.image].map(escapeCsvCell).join(",")); }
      await recordActivity(auth, `Exported ${query.platform} CSV`, "export", { storeId: store.id });
      res.type("text/csv").setHeader("Content-Disposition", `attachment; filename="${store.name.replace(/[^a-z0-9]+/gi, "-")}-${query.platform}.csv"`).send(lines.join("\n"));
    } catch (e) { next(e); }
  });

  router.post("/imports", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot import catalogs"); const input = parseOr400(res, z.object({ storeId: z.string().min(1), source: z.string().min(1).max(80), csv: z.string().max(50 * 1024 * 1024).optional() }), req.body); if (!input) return; const store = await requireStore(auth, input.storeId); if (!store) return fail(res, 404, "NOT_FOUND", "Store not found"); const db = await dbOrThrow(); const rows = input.csv ? Papa.parse<Record<string, string>>(input.csv, { header: true, skipEmptyLines: true }).data : []; const errors: unknown[] = []; let imported = 0; for (const [index, row] of rows.entries()) { const title = row.Title ?? row.name ?? row["Name"] ?? row.title; if (!title) { errors.push({ row: index + 2, message: "Title is required" }); continue; } const productId = id("product"); const product = { id: productId, orgId: auth.orgId, storeId: store.id, externalId: row.ID ?? row.id ?? row.Handle ?? `${input.source}-${index + 1}`, handle: row.Handle ?? row.slug ?? title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), title, description: row["Body (HTML)"] ?? row.Description ?? row.description ?? "", category: /coffee|pepper|spice|cardamom/i.test(title) ? "packaged-food" : "apparel", image: row["Image Src"] ?? row.Images ?? row.image ?? null, price: Number(row["Variant Price"] ?? row["Regular price"] ?? row.price ?? 0) || null, stock: Number(row["Variant Inventory Qty"] ?? row.Stock ?? row.stock ?? 0) || 0, brand: row.Vendor ?? row.brand ?? null, material: null, color: null, size: null, origin: null, status: "imported", declarations: {}, raw: row, deletedAt: null }; await db.insert(sajjaProducts).values(product); await db.insert(sajjaVariants).values({ id: id("variant"), orgId: auth.orgId, productId, sku: row["Variant SKU"] ?? row.SKU ?? `${store.id}-${index + 1}`, gtin: row.GTIN ?? null, mpn: row.MPN ?? null, options: {}, price: product.price, stock: product.stock, image: product.image }); imported++; } const record = { id: id("import"), orgId: auth.orgId, storeId: store.id, source: input.source, rows: rows.length, errors, status: errors.length ? "completed_with_errors" : "completed" }; await db.insert(sajjaImports).values(record); await enqueue(auth, "import", { importId: record.id }); await recordActivity(auth, `Imported ${imported} products from ${input.source}`, "import", { importId: record.id, imported, errors: errors.length }); res.status(201).json({ import: record, imported, errors }); } catch (e) { next(e); } });

  router.get("/team", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const db = await dbOrThrow(); const members = await db.select({ membership: sajjaMemberships, user: sajjaUsers }).from(sajjaMemberships).innerJoin(sajjaUsers, eq(sajjaMemberships.userId, sajjaUsers.id)).where(eq(sajjaMemberships.orgId, auth.orgId)); res.json({ members: members.map((m: any) => ({ id: m.user.id, email: m.user.email, name: m.user.name, role: m.membership.role, storeIds: m.membership.storeIds })) }); } catch (e) { next(e); } });
  router.post("/team/invite", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner"])) return fail(res, 403, "FORBIDDEN", "Only an owner can invite teammates"); const input = parseOr400(res, z.object({ email: z.string().email(), role: z.enum(["owner", "catalog_editor", "compliance_reviewer", "viewer"]) }), req.body); if (!input) return; const raw = crypto.randomBytes(32).toString("hex"); const db = await dbOrThrow(); await db.insert(sajjaInvites).values({ id: id("invite"), orgId: auth.orgId, email: input.email.toLowerCase(), role: input.role, tokenHash: hash(raw), expiresAt: new Date(Date.now() + 7 * 86400000) }); await db.insert(sajjaOutbox).values({ id: id("outbox"), orgId: auth.orgId, kind: "invite", recipient: input.email, payload: { link: `/invite/${raw}`, message: "Demo mode: this link would be emailed." } }); res.status(201).json({ success: true, ...(process.env.DEMO_MODE === "true" ? { demoLink: `/invite/${raw}`, message: "Demo mode: this link would be emailed." } : {}) }); } catch (e) { next(e); } });
  router.get("/reports", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const ids = await allStoreIds(auth, z.string().optional().parse(req.query.storeId)); const db = await dbOrThrow(); const reports = await db.select().from(sajjaReports).where(eq(sajjaReports.orgId, auth.orgId)).orderBy(desc(sajjaReports.createdAt)); res.json({ reports: reports.filter((r: any) => !r.storeId || ids.includes(r.storeId)).map((r: any) => ({ id: r.id, period: r.period, storeId: r.storeId, createdAt: r.createdAt, pdfAvailable: false, downloadUrl: `/api/v1/reports/${r.id}/download` })) }); } catch (e) { next(e); } });
  router.post("/reports", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner", "catalog_editor"])) return fail(res, 403, "FORBIDDEN", "Your role cannot generate reports"); const input = parseOr400(res, z.object({ storeId: z.string().optional() }), req.body); if (!input) return; if (input.storeId && !(await requireStore(auth, input.storeId))) return fail(res, 404, "NOT_FOUND", "Store not found"); const db = await dbOrThrow(); const stores = input.storeId ? [(await requireStore(auth, input.storeId))!] : await Promise.all((await allStoreIds(auth)).map((s: string) => requireStore(auth, s))).then(a => a.filter(Boolean)); const html = `<html><head><meta charset="utf-8"><title>Sajja readiness report</title></head><body><h1>Sajja readiness report</h1><p>Generated ${new Date().toISOString()}</p><p>PDF unavailable in this backend-only build; this HTML report is downloadable and clearly labelled.</p><p>Design &amp; developed by mydesignnexus — https://www.mydesignnexus.in/</p><p>WhatsApp Contact: +91 8861 241984</p><ul>${stores.map((s: any) => `<li>${s.name} — ${s.platform}</li>`).join("")}</ul></body></html>`; const report = { id: id("report"), orgId: auth.orgId, storeId: input.storeId ?? null, period: new Date().toISOString().slice(0, 7), html, shareTokenHash: null, expiresAt: new Date(Date.now() + 30 * 86400000) }; await db.insert(sajjaReports).values(report); await enqueue(auth, "report", { reportId: report.id }); res.status(201).json({ report: { id: report.id, period: report.period, pdfAvailable: false, htmlAvailable: true, downloadUrl: `/api/v1/reports/${report.id}/download` } }); } catch (e) { next(e); } });
  router.get("/reports/:id/download", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const db = await dbOrThrow(); const report = (await db.select().from(sajjaReports).where(and(eq(sajjaReports.id, req.params.id), eq(sajjaReports.orgId, auth.orgId))).limit(1))[0]; if (!report || (report.storeId && !(await requireStore(auth, report.storeId)))) return fail(res, 404, "NOT_FOUND", "Report not found"); res.type("html").setHeader("Content-Disposition", `attachment; filename="sajja-report-${report.id}.html"`).send(report.html); } catch (e) { next(e); } });
  router.get("/settings", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const db = await dbOrThrow(); const setting = (await db.select().from(sajjaSettings).where(eq(sajjaSettings.orgId, auth.orgId)).limit(1))[0]; res.json({ settings: setting?.values ?? {} }); } catch (e) { next(e); } });
  router.patch("/settings", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; if (!roleAllowed(auth, ["owner"])) return fail(res, 403, "FORBIDDEN", "Only an owner can edit settings"); const input = parseOr400(res, z.record(z.string(), z.unknown()), req.body); if (!input) return; const db = await dbOrThrow(); const existing = (await db.select().from(sajjaSettings).where(eq(sajjaSettings.orgId, auth.orgId)).limit(1))[0]; if (existing) await db.update(sajjaSettings).set({ values: input }).where(eq(sajjaSettings.orgId, auth.orgId)); else await db.insert(sajjaSettings).values({ orgId: auth.orgId, values: input }); res.json({ settings: input }); } catch (e) { next(e); } });
  router.get("/activity", async (req: AuthedRequest, res: Response, next: NextFunction) => { try { const auth = req.sajjaAuth!; const db = await dbOrThrow(); const activity = await db.select().from(sajjaActivity).where(eq(sajjaActivity.orgId, auth.orgId)).orderBy(desc(sajjaActivity.createdAt)).limit(100); res.json({ activity }); } catch (e) { next(e); } });

  router.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => { console.error("[Sajja API]", error); if (!res.headersSent) res.status(500).json(errorBody("INTERNAL_ERROR", "The request could not be completed")); });
  app.get("/demo-stores/:slug", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const db = await dbOrThrow();
      const store = (await db.select().from(sajjaStores).where(eq(sajjaStores.id, req.params.slug === "malnad-spice" ? "store_nandi_malnad" : req.params.slug === "hampi-handloom" ? "store_nandi_hampi" : "store_nandi_hampi")).limit(1))[0];
      if (!store) return res.status(404).type("html").send("Demo store not found");
      const product = (await db.select().from(sajjaProducts).where(eq(sajjaProducts.storeId, store.id)).limit(1))[0];
      if (!product) return res.status(404).type("html").send("Demo store has no products");
      const jsonLd = { "@context": "https://schema.org", "@type": "Product", name: product.title, description: product.description, image: product.image ? [product.image] : [], offers: { "@type": "Offer", priceCurrency: "INR", price: product.price, availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } };
      res.setHeader("X-Built-By", "mydesignnexus").type("html").send(`<!doctype html><html><head><meta charset="utf-8"><title>${store.name}</title><script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head><body><h1>${store.name}</h1><p>${product.title}</p><p>Design &amp; developed by mydesignnexus — https://www.mydesignnexus.in/</p><p>WhatsApp Contact: +91 8861 241984</p></body></html>`);
    } catch (e) { next(e); }
  });
  app.use("/api/v1", router);
}

export async function prepareSajjaDatabase() { await seedSajja(); await ensureDemoImageFixtures(); }

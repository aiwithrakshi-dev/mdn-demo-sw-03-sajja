/*! 
 * Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */
import {
  boolean,
  datetime,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  mediumtext,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

const id = (name = "id") => varchar(name, { length: 64 });
const createdUpdated = {
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
};

export const sajjaOrganizations = mysqlTable("sajja_organizations", {
  id: id().primaryKey(),
  kind: mysqlEnum("kind", ["agency", "store_owner"]).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  settings: json("settings").$type<Record<string, unknown>>().notNull(),
  watermarkOn: boolean("watermark_on").default(true).notNull(),
  skusUsed: int("skus_used").default(0).notNull(),
  ...createdUpdated,
});

export const sajjaUsers = mysqlTable("sajja_users", {
  id: id().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["platform_admin", "owner", "catalog_editor", "compliance_reviewer", "viewer"]).notNull(),
  failedLogins: int("failed_logins").default(0).notNull(),
  lockedUntil: datetime("locked_until"),
  theme: mysqlEnum("theme", ["light", "dark", "system"]).default("light").notNull(),
  ...createdUpdated,
}, table => ({ emailUnique: uniqueIndex("sajja_users_email_unique").on(table.email) }));

export const sajjaMemberships = mysqlTable("sajja_memberships", {
  id: id().primaryKey(),
  userId: varchar("user_id", { length: 64 }).notNull(),
  orgId: varchar("org_id", { length: 64 }).notNull(),
  role: mysqlEnum("role", ["platform_admin", "owner", "catalog_editor", "compliance_reviewer", "viewer"]).notNull(),
  storeIds: json("store_ids").$type<string[]>().notNull(),
  ...createdUpdated,
}, table => ({ orgIdx: index("sajja_memberships_org_idx").on(table.orgId), userIdx: index("sajja_memberships_user_idx").on(table.userId), userOrgUnique: uniqueIndex("sajja_memberships_user_org_unique").on(table.userId, table.orgId) }));

export const sajjaSessions = mysqlTable("sajja_sessions", {
  id: id().primaryKey(),
  userId: varchar("user_id", { length: 64 }).notNull(),
  tokenHash: varchar("token_hash", { length: 64 }).notNull(),
  expiresAt: datetime("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ tokenUnique: uniqueIndex("sajja_sessions_token_unique").on(table.tokenHash), userIdx: index("sajja_sessions_user_idx").on(table.userId) }));

export const sajjaInvites = mysqlTable("sajja_invites", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), email: varchar("email", { length: 320 }).notNull(), role: varchar("role", { length: 40 }).notNull(), tokenHash: varchar("token_hash", { length: 64 }).notNull(), expiresAt: datetime("expires_at").notNull(), usedAt: datetime("used_at"), createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ orgIdx: index("sajja_invites_org_idx").on(table.orgId), tokenUnique: uniqueIndex("sajja_invites_token_unique").on(table.tokenHash) }));

export const sajjaPasswordResets = mysqlTable("sajja_password_resets", {
  id: id().primaryKey(), userId: varchar("user_id", { length: 64 }).notNull(), tokenHash: varchar("token_hash", { length: 64 }).notNull(), expiresAt: datetime("expires_at").notNull(), usedAt: datetime("used_at"), createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ tokenUnique: uniqueIndex("sajja_password_resets_token_unique").on(table.tokenHash) }));

export const sajjaStores = mysqlTable("sajja_stores", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), name: varchar("name", { length: 255 }).notNull(), platform: mysqlEnum("platform", ["shopify", "woocommerce", "other"]).notNull(), storefrontUrl: varchar("storefront_url", { length: 500 }), location: varchar("location", { length: 255 }).notNull(), currency: varchar("currency", { length: 8 }).default("INR").notNull(), connection: varchar("connection", { length: 32 }).default("csv").notNull(), defaultPolicies: json("default_policies").$type<Record<string, unknown>>().notNull(), deletedAt: datetime("deleted_at"), ...createdUpdated,
}, table => ({ orgIdx: index("sajja_stores_org_idx").on(table.orgId) }));

export const sajjaImports = mysqlTable("sajja_imports", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), storeId: varchar("store_id", { length: 64 }).notNull(), source: varchar("source", { length: 64 }).notNull(), rows: int("rows").default(0).notNull(), errors: json("errors").$type<unknown[]>().notNull(), status: varchar("status", { length: 32 }).notNull(), createdAt: timestamp("created_at").defaultNow().notNull(), updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({ storeIdx: index("sajja_imports_store_idx").on(table.storeId), orgIdx: index("sajja_imports_org_idx").on(table.orgId) }));

export const sajjaProducts = mysqlTable("sajja_products", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), storeId: varchar("store_id", { length: 64 }).notNull(), externalId: varchar("external_id", { length: 255 }).notNull(), handle: varchar("handle", { length: 255 }).notNull(), title: varchar("title", { length: 500 }).notNull(), description: text("description").notNull(), category: varchar("category", { length: 120 }).notNull(), image: varchar("image", { length: 1000 }), price: int("price"), stock: int("stock").default(0).notNull(), brand: varchar("brand", { length: 255 }), material: varchar("material", { length: 120 }), color: varchar("color", { length: 120 }), size: varchar("size", { length: 80 }), origin: varchar("origin", { length: 120 }), status: varchar("status", { length: 32 }).default("draft").notNull(), declarations: json("declarations").$type<Record<string, unknown>>().notNull(), raw: json("raw").$type<Record<string, unknown>>().notNull(), deletedAt: datetime("deleted_at"), ...createdUpdated,
}, table => ({ orgIdx: index("sajja_products_org_idx").on(table.orgId), storeIdx: index("sajja_products_store_idx").on(table.storeId), externalUnique: uniqueIndex("sajja_products_store_external_unique").on(table.storeId, table.externalId) }));

export const sajjaVariants = mysqlTable("sajja_variants", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), productId: varchar("product_id", { length: 64 }).notNull(), sku: varchar("sku", { length: 120 }).notNull(), gtin: varchar("gtin", { length: 32 }), mpn: varchar("mpn", { length: 120 }), options: json("options").$type<Record<string, string>>().notNull(), price: int("price"), stock: int("stock").default(0).notNull(), image: varchar("image", { length: 1000 }), ...createdUpdated,
}, table => ({ productIdx: index("sajja_variants_product_idx").on(table.productId), orgIdx: index("sajja_variants_org_idx").on(table.orgId), skuUnique: uniqueIndex("sajja_variants_sku_unique").on(table.orgId, table.sku) }));

export const sajjaSuggestions = mysqlTable("sajja_suggestions", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), productId: varchar("product_id", { length: 64 }).notNull(), field: varchar("field", { length: 80 }).notNull(), value: varchar("value", { length: 500 }).notNull(), source: varchar("source", { length: 40 }).notNull(), confidence: int("confidence").notNull(), evidence: text("evidence").notNull(), status: mysqlEnum("status", ["suggested", "accepted", "rejected"]).default("suggested").notNull(), ...createdUpdated,
}, table => ({ productIdx: index("sajja_suggestions_product_idx").on(table.productId), orgIdx: index("sajja_suggestions_org_idx").on(table.orgId) }));

export const sajjaFixes = mysqlTable("sajja_fixes", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), productId: varchar("product_id", { length: 64 }).notNull(), field: varchar("field", { length: 80 }).notNull(), beforeValue: text("before_value"), afterValue: text("after_value").notNull(), source: varchar("source", { length: 40 }).notNull(), status: varchar("status", { length: 32 }).default("draft").notNull(), approvedBy: varchar("approved_by", { length: 64 }), batchId: varchar("batch_id", { length: 64 }), createdAt: timestamp("created_at").defaultNow().notNull(), updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({ productIdx: index("sajja_fixes_product_idx").on(table.productId), orgIdx: index("sajja_fixes_org_idx").on(table.orgId), batchIdx: index("sajja_fixes_batch_idx").on(table.batchId) }));

export const sajjaEditBatches = mysqlTable("sajja_edit_batches", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), userId: varchar("user_id", { length: 64 }).notNull(), description: varchar("description", { length: 255 }).notNull(), changes: json("changes").$type<Array<Record<string, unknown>>>().notNull(), undoneAt: datetime("undone_at"), createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ orgIdx: index("sajja_edit_batches_org_idx").on(table.orgId) }));

export const sajjaFeedVersions = mysqlTable("sajja_feed_versions", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), storeId: varchar("store_id", { length: 64 }).notNull(), name: varchar("name", { length: 120 }).notNull(), profile: varchar("profile", { length: 80 }).notNull(), profileVersion: varchar("profile_version", { length: 30 }).notNull(), items: int("items").default(0).notNull(), errors: json("errors").$type<unknown[]>().notNull(), warnings: json("warnings").$type<unknown[]>().notNull(), status: varchar("status", { length: 32 }).notNull(), payload: mediumtext("payload").notNull(), createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ storeIdx: index("sajja_feed_versions_store_idx").on(table.storeId), orgIdx: index("sajja_feed_versions_org_idx").on(table.orgId) }));

export const sajjaAgents = mysqlTable("sajja_agents", { id: id().primaryKey(), key: varchar("key", { length: 80 }).notNull().unique(), name: varchar("name", { length: 120 }).notNull(), profile: json("profile").$type<Record<string, unknown>>().notNull(), simulated: boolean("simulated").default(true).notNull() });

export const sajjaAgentTests = mysqlTable("sajja_agent_tests", {
  id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), storeId: varchar("store_id", { length: 64 }).notNull(), query: text("query").notNull(), agent: varchar("agent", { length: 80 }).notNull(), simulated: boolean("simulated").default(true).notNull(), picks: json("picks").$type<unknown[]>().notNull(), before: json("before").$type<unknown[]>().notNull(), after: json("after").$type<unknown[]>().notNull(), createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({ storeIdx: index("sajja_agent_tests_store_idx").on(table.storeId), orgIdx: index("sajja_agent_tests_org_idx").on(table.orgId) }));

export const sajjaActivity = mysqlTable("sajja_activity", { id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), userId: varchar("user_id", { length: 64 }), text: varchar("text", { length: 500 }).notNull(), type: varchar("type", { length: 40 }).notNull(), metadata: json("metadata").$type<Record<string, unknown>>().notNull(), createdAt: timestamp("created_at").defaultNow().notNull() }, table => ({ orgIdx: index("sajja_activity_org_idx").on(table.orgId), createdIdx: index("sajja_activity_created_idx").on(table.createdAt) }));

export const sajjaJobs = mysqlTable("sajja_jobs", { id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }), kind: varchar("kind", { length: 80 }).notNull(), payload: json("payload").$type<Record<string, unknown>>().notNull(), status: varchar("status", { length: 24 }).default("queued").notNull(), attempts: int("attempts").default(0).notNull(), availableAt: datetime("available_at").notNull(), lockedAt: datetime("locked_at"), finishedAt: datetime("finished_at"), error: text("error"), createdAt: timestamp("created_at").defaultNow().notNull(), updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull() }, table => ({ orgIdx: index("sajja_jobs_org_idx").on(table.orgId), statusIdx: index("sajja_jobs_status_idx").on(table.status) }));

export const sajjaDeclarations = mysqlTable("sajja_declarations", { id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), productId: varchar("product_id", { length: 64 }).notNull(), fields: json("fields").$type<Record<string, string>>().notNull(), acceptedBy: varchar("accepted_by", { length: 64 }), acceptedAt: datetime("accepted_at"), createdAt: timestamp("created_at").defaultNow().notNull(), updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull() }, table => ({ productUnique: uniqueIndex("sajja_declarations_product_unique").on(table.productId), orgIdx: index("sajja_declarations_org_idx").on(table.orgId) }));

export const sajjaReports = mysqlTable("sajja_reports", { id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }).notNull(), storeId: varchar("store_id", { length: 64 }), period: varchar("period", { length: 40 }).notNull(), html: text("html").notNull(), shareTokenHash: varchar("share_token_hash", { length: 64 }), expiresAt: datetime("expires_at"), createdAt: timestamp("created_at").defaultNow().notNull() }, table => ({ orgIdx: index("sajja_reports_org_idx").on(table.orgId), storeIdx: index("sajja_reports_store_idx").on(table.storeId) }));

export const sajjaOutbox = mysqlTable("sajja_outbox", { id: id().primaryKey(), orgId: varchar("org_id", { length: 64 }), kind: varchar("kind", { length: 40 }).notNull(), recipient: varchar("recipient", { length: 320 }).notNull(), payload: json("payload").$type<Record<string, unknown>>().notNull(), sentAt: datetime("sent_at"), createdAt: timestamp("created_at").defaultNow().notNull() });

export const sajjaSettings = mysqlTable("sajja_settings", { orgId: varchar("org_id", { length: 64 }).primaryKey(), values: json("values").$type<Record<string, unknown>>().notNull(), updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull() });

export const sajjaSeedMarkers = mysqlTable("sajja_seed_markers", { version: varchar("version", { length: 80 }).primaryKey(), evidence: json("evidence").$type<Record<string, unknown>>().notNull(), completedAt: timestamp("completed_at").defaultNow().notNull() });

export type SajjaOrganization = typeof sajjaOrganizations.$inferSelect;
export type SajjaUser = typeof sajjaUsers.$inferSelect;
export type SajjaProduct = typeof sajjaProducts.$inferSelect;
export type SajjaStore = typeof sajjaStores.$inferSelect;
export type SajjaVariant = typeof sajjaVariants.$inferSelect;
export type SajjaSuggestion = typeof sajjaSuggestions.$inferSelect;

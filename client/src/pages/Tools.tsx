/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  Code2,
  Download,
  FileCheck2,
  FileText,
  Globe2,
  Loader2,
  LogOut,
  Moon,
  MoreHorizontal,
  Palette,
  Play,
  Plus,
  RefreshCw,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store as StoreIcon,
  Sun,
  Table2,
  TestTube2,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  Button,
  Credit,
  Empty,
  ErrorState,
  Info,
  Loading,
  Modal,
  PageHeader,
  ScoreTag,
  Status,
} from "@/components/SajjaUI";
import { api, useApi, type Product, type Store, type User } from "@/lib/api";
import "./Tools.css";

type ToolsProps = { view: string; storeId: string; user: User };
type ApiEnvelope<T> = T & { error?: { message?: string } };
type StoresResponse = { stores?: Store[] };
type ProductsResponse = { products?: Product[]; total?: number };
type FeedsResponse = { feeds?: Feed[] };
type TestsResponse = { tests?: AgentTest[] };
type ReportsResponse = { reports?: Report[] };
type ActivityResponse = { activity?: ActivityItem[] };
type SettingsResponse = { settings?: WorkspaceSettings };
type TeamResponse = { members?: TeamMember[] };

type Feed = {
  id: string;
  profile?: string;
  profileKey?: string;
  status?: string;
  items?: number;
  errors?: unknown[];
  warnings?: unknown[];
  createdAt?: string;
};
type AgentPick = {
  productId?: string;
  title?: string;
  rank?: number;
  reason?: string;
  score?: number;
  image?: string;
  price?: number;
};
type AgentTest = {
  id: string;
  query?: string;
  agent?: string;
  agentKey?: string;
  createdAt?: string;
  simulated?: boolean;
  picks?: AgentPick[];
  before?: AgentPick[];
  after?: AgentPick[];
};
type Report = {
  id: string;
  period?: string;
  status?: string;
  createdAt?: string;
  downloadUrl?: string;
  shareUrl?: string;
  pdfAvailable?: boolean;
  htmlAvailable?: boolean;
};
type ActivityItem = {
  id: string;
  text?: string;
  type?: string;
  createdAt?: string;
  metadata?: Record<string, unknown>;
};
type WorkspaceSettings = {
  theme?: "light" | "dark" | "system";
  workspaceName?: string;
  emailNotifications?: boolean;
  demoMode?: boolean;
};
type TeamMember = {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  status?: string;
  lastSeen?: string;
};

type Permission =
  | "owner"
  | "catalog_editor"
  | "compliance_reviewer"
  | "viewer"
  | "platform_admin";
const PROFILE_OPTIONS = [
  {
    key: "google_merchant",
    label: "Google Merchant Center",
    description: "TSV/XML product data for Google shopping surfaces.",
    format: "TSV",
  },
  {
    key: "openai_product_feed",
    label: "OpenAI product feed",
    description: "Structured product data for ChatGPT discovery.",
    format: "JSON",
  },
  {
    key: "product_json_ld",
    label: "Product JSON-LD",
    description: "Copy-ready Product and Offer markup.",
    format: "JSON-LD",
  },
  {
    key: "shopify_csv",
    label: "Shopify CSV",
    description: "Import-ready changes for Shopify catalogs.",
    format: "CSV",
  },
  {
    key: "woocommerce_csv",
    label: "WooCommerce CSV",
    description: "Import-ready changes keyed by ID and SKU.",
    format: "CSV",
  },
] as const;
const AGENT_OPTIONS = [
  "chatgpt_shopping",
  "google_ai_mode",
  "perplexity",
  "copilot",
];
const AGENT_LABELS: Record<string, string> = {
  chatgpt_shopping: "ChatGPT shopping",
  google_ai_mode: "Google AI Mode",
  perplexity: "Perplexity",
  copilot: "Copilot",
};
const VIEW_LABELS: Record<string, string> = {
  feeds: "Feeds",
  "agent-tests": "Agent tests",
  declarations: "Declarations",
  exports: "Exports",
  reports: "Reports",
  settings: "Settings",
  activity: "Activity",
  onboarding: "Onboarding",
  team: "Team",
  "design-system": "Design system",
  about: "About",
  admin: "Admin console",
};

function roleOf(user: User): Permission {
  const role = String(user.role || "").toLowerCase();
  if (role === "platform_admin") return "platform_admin";
  if (role === "compliance_reviewer") return "compliance_reviewer";
  if (role === "catalog_editor") return "catalog_editor";
  if (role === "viewer") return "viewer";
  if (role === "owner") return "owner";
  return "viewer";
}
function can(role: Permission, action: string) {
  if (role === "platform_admin") return true;
  if (action === "read") return true;
  if (action === "edit") return role === "owner" || role === "catalog_editor";
  if (action === "declaration")
    return role === "owner" || role === "compliance_reviewer";
  if (action === "test" || action === "export")
    return [
      "owner",
      "catalog_editor",
      "compliance_reviewer",
      "viewer",
    ].includes(role);
  if (action === "import") return role === "owner" || role === "catalog_editor";
  if (action === "owner" || action === "team") return role === "owner";
  if (action === "admin") return false;
  return false;
}
function roleReason(role: Permission, action: string) {
  if (action === "declaration")
    return role === "compliance_reviewer"
      ? "Only Compliance reviewers or Owners can accept legal declarations."
      : "Only a Compliance reviewer or Owner can accept legal declarations.";
  if (action === "test")
    return "Your role can review this area but cannot run agent tests.";
  if (action === "export")
    return "Your role can review this area but cannot download exports.";
  if (action === "import")
    return "Only Owners or Catalog editors can import catalogs.";
  if (action === "owner")
    return "Only the workspace Owner can change this setting.";
  if (action === "team")
    return "Only the workspace Owner can invite teammates.";
  if (action === "edit")
    return "Viewers and Compliance reviewers can review this information but cannot edit products.";
  if (action === "admin")
    return "Platform admin access is required for this console.";
  return "Your role can review this area but cannot change it.";
}
function displayDate(value?: string) {
  if (!value) return "Not yet";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}
function prettyKey(value?: string) {
  return String(value || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, letter => letter.toUpperCase());
}
function navigateTo(nextView: string, storeId: string) {
  const path = `/app/${encodeURIComponent(nextView)}${storeId ? `?storeId=${encodeURIComponent(storeId)}` : ""}`;
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
function RoleAction({
  role,
  action,
  children,
  onClick,
  disabled,
  className = "",
  type = "button",
}: {
  role: Permission;
  action: string;
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  const allowed = can(role, action);
  return (
    <Button
      type={type}
      className={className}
      disabled={disabled || !allowed}
      title={!allowed ? roleReason(role, action) : undefined}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
function ScreenState({
  query,
  children,
  empty,
}: {
  query: {
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => void;
  };
  children: ReactNode;
  empty?: ReactNode;
}) {
  if (query.isLoading) return <Loading />;
  if (query.isError)
    return <ErrorState error={query.error} retry={query.refetch} />;
  return <>{empty ?? children}</>;
}
function ViewIntro({
  view,
  store,
  children,
}: {
  view: string;
  store?: Store;
  children?: ReactNode;
}) {
  return (
    <PageHeader
      eyebrow={store ? `${store.name} · ${store.platform}` : "Workspace tools"}
      title={VIEW_LABELS[view] || "Tools"}
      description={
        view === "about"
          ? "A clear record of what Sajja does, what is simulated, and who made it."
          : undefined
      }
    >
      {children}
    </PageHeader>
  );
}
function StorePill({ store }: { store?: Store }) {
  return store ? (
    <span className="tools-store-pill">
      <StoreIcon size={15} />
      {store.name}
      <ChevronDown size={14} />
    </span>
  ) : null;
}

function FeedsScreen({
  store,
  storeId,
  role,
}: {
  store?: Store;
  storeId: string;
  role: Permission;
}) {
  const queryClient = useQueryClient();
  const feedsQuery = useApi<FeedsResponse>(
    `/feeds?storeId=${encodeURIComponent(storeId)}`
  );
  const [preview, setPreview] = useState<{
    feed: Feed;
    text: string;
    loading: boolean;
  } | null>(null);
  const [pendingProfile, setPendingProfile] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const generate = useMutation({
    mutationFn: (profile: string) => api("/feeds", { storeId, profile }),
    onSuccess: () => {
      toast.success("Feed generation started.");
      queryClient.invalidateQueries({
        queryKey: [`/feeds?storeId=${storeId}`],
      });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const sync = async (id: string) => {
    setSyncingId(id);
    try {
      await api(`/feeds/${id}/sync`, {}, "POST");
      toast.success("Simulated sync requested.");
      queryClient.invalidateQueries({
        queryKey: [`/feeds?storeId=${storeId}`],
      });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSyncingId(null);
    }
  };
  const openPreview = async (feed: Feed) => {
    setPreview({ feed, text: "", loading: true });
    try {
      const response = await fetch(`/api/v1/feeds/${feed.id}/download`, {
        credentials: "include",
      });
      const text = await response.text();
      if (!response.ok)
        throw new Error("The feed preview could not be loaded.");
      setPreview({ feed, text, loading: false });
    } catch (error) {
      setPreview({ feed, text: (error as Error).message, loading: false });
    }
  };
  const feeds = feedsQuery.data?.feeds ?? [];
  return (
    <div className="tools-page">
      <ViewIntro view="feeds" store={store}>
        <StorePill store={store} />
      </ViewIntro>
      <Info>
        Profiles are versioned against their publisher specification. Products
        with blocking issues are left out. Shopify and WooCommerce API
        connections remain labelled simulated.
      </Info>
      <section className="section-heading">
        <div>
          <h2>Generate a feed</h2>
          <p className="muted">
            Choose a destination; Sajja records a version and lists any excluded
            products.
          </p>
        </div>
      </section>
      <div className="tool-grid profile-grid">
        {PROFILE_OPTIONS.map(profile => (
          <article className="panel profile-card" key={profile.key}>
            <div className="profile-card-top">
              <span className="icon-tile">
                <Globe2 size={18} />
              </span>
              <span className="status neutral">{profile.format}</span>
            </div>
            <h3>{profile.label}</h3>
            <p className="muted">{profile.description}</p>
            <RoleAction
              role={role}
              action="edit"
              className="btn primary full"
              disabled={generate.isPending && pendingProfile === profile.key}
              onClick={() => {
                setPendingProfile(profile.key);
                generate.mutate(profile.key);
              }}
            >
              {generate.isPending && pendingProfile === profile.key ? (
                <>
                  <Loader2 className="spin" size={15} />
                  Generating…
                </>
              ) : (
                <>
                  <Zap size={15} />
                  Generate feed
                </>
              )}
            </RoleAction>
            {!can(role, "edit") && (
              <small className="role-note">{roleReason(role, "edit")}</small>
            )}
          </article>
        ))}
      </div>
      <section className="section-heading tools-section-gap">
        <div>
          <h2>Feed history</h2>
          <p className="muted">
            Preview the exact download or request a simulated sync.
          </p>
        </div>
      </section>
      <ScreenState
        query={feedsQuery}
        empty={
          feeds.length === 0 ? (
            <Empty
              title="No feed versions yet"
              description="Generate a profile above to create the first version for this store."
              action={
                <RoleAction
                  role={role}
                  action="edit"
                  onClick={() =>
                    document
                      .querySelector(".profile-grid")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Generate a feed
                </RoleAction>
              }
            />
          ) : undefined
        }
      >
        {
          <div className="panel table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
            <table className="tools-table">
              <caption className="sr-only">Generated feed versions</caption>
              <thead>
                <tr>
                  <th scope="col">Profile</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="numeric">
                    Items
                  </th>
                  <th scope="col" className="numeric">
                    Issues
                  </th>
                  <th scope="col">Created</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {feeds.map(feed => (
                  <tr key={feed.id}>
                    <td>
                      <strong>
                        {prettyKey(feed.profileKey || feed.profile)}
                      </strong>
                      <small className="muted block">Version {feed.id}</small>
                    </td>
                    <td>
                      <Status
                        tone={
                          feed.status === "ready" || feed.status === "completed"
                            ? "ready"
                            : feed.status === "error"
                              ? "error"
                              : "todo"
                        }
                      >
                        {prettyKey(feed.status || "queued")}
                      </Status>
                    </td>
                    <td className="numeric mono">{feed.items ?? "—"}</td>
                    <td className="numeric mono">
                      {(feed.errors?.length ?? 0) +
                        (feed.warnings?.length ?? 0)}
                    </td>
                    <td>{displayDate(feed.createdAt)}</td>
                    <td>
                      <div className="row-actions">
                        <Button
                          variant="ghost"
                          aria-label={`Preview ${prettyKey(feed.profileKey || feed.profile)}`}
                          onClick={() => openPreview(feed)}
                        >
                          <FileText size={16} />
                          Preview
                        </Button>
                        <a
                          className="btn ghost"
                          href={`/api/v1/feeds/${feed.id}/download`}
                          download
                          aria-label={`Download ${prettyKey(feed.profileKey || feed.profile)}`}
                        >
                          <Download size={16} />
                          Download
                        </a>
                        <RoleAction
                          role={role}
                          action="edit"
                          disabled={syncingId === feed.id}
                          onClick={() => sync(feed.id)}
                        >
                          {syncingId === feed.id ? (
                            <Loader2 className="spin" size={16} />
                          ) : (
                            <RefreshCw size={16} />
                          )}
                          Sync
                        </RoleAction>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </ScreenState>
      {preview && (
        <Modal
          title={`Preview · ${prettyKey(preview.feed.profileKey || preview.feed.profile)}`}
          onClose={() => setPreview(null)}
        >
          <div className="preview-body">
            {preview.loading ? (
              <Loading />
            ) : (
              <pre className="feed-preview">{preview.text}</pre>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function AgentTestsScreen({
  store,
  storeId,
  role,
}: {
  store?: Store;
  storeId: string;
  role: Permission;
}) {
  const queryClient = useQueryClient();
  const query = useApi<TestsResponse>(
    `/agent-tests?storeId=${encodeURIComponent(storeId)}`
  );
  const [text, setText] = useState(
    "Find a pure cotton indigo kurta in size M under ₹1,500"
  );
  const [agent, setAgent] = useState(AGENT_OPTIONS[0]);
  const run = useMutation({
    mutationFn: () =>
      api("/agent-tests", { storeId, query: text.trim(), agent }),
    onSuccess: () => {
      toast.success("Simulated agent test recorded.");
      queryClient.invalidateQueries({
        queryKey: [`/agent-tests?storeId=${storeId}`],
      });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const tests = query.data?.tests ?? [];
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      toast.error("Add a shopper query first.");
      return;
    }
    run.mutate();
  };
  return (
    <div className="tools-page">
      <ViewIntro view="agent-tests" store={store}>
        <span className="simulated-badge">
          <TestTube2 size={15} />
          Simulated agents
        </span>
      </ViewIntro>
      <section className="panel agent-form-panel">
        <div className="panel-heading">
          <div>
            <h2>Ask a shopper question</h2>
            <p className="muted">
              A deterministic catalog demonstration, not a live
              shopping-assistant test.
            </p>
          </div>
          <Status tone="info">No live assistant connection</Status>
        </div>
        <form className="agent-form" onSubmit={submit}>
          <div className="field field-grow">
            <label htmlFor="agent-query">Shopper query</label>
            <textarea
              id="agent-query"
              value={text}
              onChange={event => setText(event.target.value)}
              rows={3}
              placeholder="For example: black linen shirt, size M, under ₹2,000"
            />
            <small className="muted">
              Queries are stored as entered. Full multilingual constraint
              parsing is not yet implemented.
            </small>
          </div>
          <div className="field">
            <label htmlFor="agent-profile">Agent profile</label>
            <select
              id="agent-profile"
              value={agent}
              onChange={event => setAgent(event.target.value)}
            >
              {AGENT_OPTIONS.map(key => (
                <option key={key} value={key}>
                  {AGENT_LABELS[key]}
                </option>
              ))}
            </select>
            <small className="muted">Every result is labelled simulated.</small>
          </div>
          <div className="form-action">
            <RoleAction
              role={role}
              action="test"
              type="submit"
              disabled={run.isPending || !text.trim()}
            >
              {run.isPending ? (
                <>
                  <Loader2 className="spin" size={16} />
                  Running…
                </>
              ) : (
                <>
                  <Play size={16} />
                  Run test
                </>
              )}
            </RoleAction>
          </div>
        </form>
        {!can(role, "test") && (
          <div className="role-note">{roleReason(role, "test")}</div>
        )}
      </section>
      <section className="section-heading tools-section-gap">
        <div>
          <h2>Test history</h2>
          <p className="muted">
            Inspect recorded demonstration picks and their stated reasons.
          </p>
        </div>
      </section>
      <ScreenState
        query={query}
        empty={
          tests.length === 0 ? (
            <Empty
              title="No agent tests yet"
              description="Run a shopper query to see which products a simulated agent would pick."
              action={
                <button
                  className="btn secondary"
                  onClick={() =>
                    document.getElementById("agent-query")?.focus()
                  }
                >
                  Write a query
                </button>
              }
            />
          ) : undefined
        }
      >
        {
          <div className="stack test-list">
            {tests.map(test => (
              <article className="panel test-card" key={test.id}>
                <div className="test-card-header">
                  <div>
                    <span className="eyebrow">
                      {displayDate(test.createdAt)}
                    </span>
                    <h3>{test.query || "Untitled query"}</h3>
                  </div>
                  <div className="test-meta">
                    <span className="simulated-badge">Simulated</span>
                    <strong>
                      {AGENT_LABELS[test.agentKey || test.agent || ""] ||
                        prettyKey(test.agentKey || test.agent)}
                    </strong>
                  </div>
                </div>
                <div className="pick-grid">
                  {(test.picks ?? []).slice(0, 5).map((pick, index) => (
                    <div
                      className="pick-card"
                      key={`${test.id}-${pick.productId ?? index}`}
                    >
                      <div className="pick-rank">{pick.rank ?? index + 1}</div>
                      <div>
                        <strong>
                          {pick.title || `Product ${pick.productId ?? "—"}`}
                        </strong>
                        <p className="muted">
                          {pick.reason ||
                            "Ranked from structured product data."}
                        </p>
                      </div>
                      {typeof pick.score === "number" && (
                        <span className="mono score-small">
                          {Math.round(pick.score)}%
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {(test.picks ?? []).length === 0 && (
                  <p className="muted">
                    The agent did not return a product pick for this query.
                  </p>
                )}
              </article>
            ))}
          </div>
        }
      </ScreenState>
    </div>
  );
}

function DeclarationsScreen({
  store,
  storeId,
  role,
}: {
  store?: Store;
  storeId: string;
  role: Permission;
}) {
  const queryClient = useQueryClient();
  const productsQuery = useApi<ProductsResponse>(
    `/products?storeId=${encodeURIComponent(storeId)}`
  );
  const products = (productsQuery.data?.products ?? []).filter(
    product => product.category === "packaged-food"
  );
  const [selected, setSelected] = useState<Product | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [productDraft, setProductDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const declarationFields = [
    ["makerName", "Manufacturer, packer or importer name"],
    ["makerAddress", "Manufacturer, packer or importer address"],
    ["countryOfOrigin", "Country of origin"],
    ["genericName", "Generic name"],
    ["netQuantity", "Net quantity"],
    ["mrp", "MRP inclusive of all taxes"],
    ["consumerCare", "Consumer care details"],
  ];
  const editableProductFields = [
    ["title", "Product title"],
    ["material", "Material"],
    ["color", "Colour"],
    ["size", "Size"],
    ["description", "Description"],
  ] as const;
  const open = (product: Product) => {
    setSelected(product);
    setDraft(
      Object.fromEntries(
        declarationFields.map(([key]) => [
          key,
          String(product.declarations?.[key] ?? ""),
        ])
      )
    );
  };
  const openProduct = (product: Product) => {
    setEditing(product);
    setProductDraft({
      title: product.title || "",
      description: product.description || "",
      material: product.material || "",
      color: product.color || "",
      size: product.size || "",
    });
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api(`/declarations/${selected.id}`, { fields: draft }, "POST");
      toast.success("Declaration accepted.");
      setSelected(null);
      queryClient.invalidateQueries({
        queryKey: [`/products?storeId=${storeId}`],
      });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const saveProduct = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      for (const [field] of editableProductFields) {
        const nextValue = productDraft[field] ?? "";
        const previousValue = String(editing[field as keyof Product] ?? "");
        if (nextValue !== previousValue)
          await api(
            `/products/${editing.id}`,
            { field, value: nextValue },
            "PATCH"
          );
      }
      toast.success("Product changes saved.");
      setEditing(null);
      queryClient.invalidateQueries({
        queryKey: [`/products?storeId=${storeId}`],
      });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="tools-page">
      <ViewIntro view="declarations" store={store}>
        <ShieldCheck size={20} className="header-icon" />
      </ViewIntro>
      <Info>
        India declarations apply to packaged-food products only. Enter each
        required value from verified packaging or compliance records; submitting
        accepts the declaration.
      </Info>
      <ScreenState
        query={productsQuery}
        empty={
          products.length === 0 ? (
            <Empty
              title="No packaged-food products to review"
              description="Import a packaged-food catalog before completing India declarations."
              action={
                <button
                  className="btn secondary"
                  onClick={() => navigateTo("onboarding", storeId)}
                >
                  Import a catalog
                </button>
              }
            />
          ) : undefined
        }
      >
        {
          <div className="panel table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
            <table className="tools-table">
              <caption className="sr-only">
                Products and declaration readiness
              </caption>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Origin</th>
                  <th scope="col">Declaration fields</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => {
                  const completed = declarationFields.filter(([key]) =>
                    Boolean(String(product.declarations?.[key] ?? "").trim())
                  ).length;
                  const fieldCount = declarationFields.length;
                  return (
                    <tr key={product.id}>
                      <td>
                        <strong>{product.title}</strong>
                        <small className="muted block mono">
                          {product.sku || `Product ${product.id}`}
                        </small>
                      </td>
                      <td>{product.category || "Unmapped"}</td>
                      <td>
                        {product.origin ? (
                          <Status tone="ready">{product.origin}</Status>
                        ) : (
                          <Status tone="todo">Not supplied</Status>
                        )}
                      </td>
                      <td>
                        <span className="mono">
                          {completed} / {fieldCount}
                        </span>
                        <div className="progress-track">
                          <span
                            style={{
                              width: `${Math.min(100, (completed / fieldCount) * 100)}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <div className="row-actions">
                          <RoleAction
                            role={role}
                            action="edit"
                            onClick={() => openProduct(product)}
                          >
                            Edit product
                          </RoleAction>
                          <RoleAction
                            role={role}
                            action="declaration"
                            onClick={() => open(product)}
                          >
                            Review declaration
                          </RoleAction>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        }
      </ScreenState>
      {selected && (
        <Modal
          title={`Declarations · ${selected.title}`}
          onClose={() => setSelected(null)}
        >
          <form className="modal-form" onSubmit={save}>
            <p className="muted">
              These inputs stay blank until a person provides a verified value.
              Submitting this form accepts the declaration for this product.
            </p>
            {declarationFields.map(([key, label]) => (
              <div className="field" key={key}>
                <label htmlFor={`declaration-${key}`}>
                  {label}
                  <span className="required"> *</span>
                </label>
                <input
                  id={`declaration-${key}`}
                  required
                  value={draft[key] ?? ""}
                  onChange={event =>
                    setDraft(current => ({
                      ...current,
                      [key]: event.target.value,
                    }))
                  }
                />
              </div>
            ))}
            <div className="modal-actions">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setSelected(null)}
              >
                Cancel
              </Button>
              <RoleAction
                role={role}
                action="declaration"
                type="submit"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="spin" size={16} />
                    Saving…
                  </>
                ) : (
                  <>
                    <FileCheck2 size={16} />
                    Accept declaration
                  </>
                )}
              </RoleAction>
            </div>
          </form>
        </Modal>
      )}
      {editing && (
        <Modal
          title={`Edit product · ${editing.title}`}
          onClose={() => setEditing(null)}
        >
          <form className="modal-form" onSubmit={saveProduct}>
            <Info>
              Only explicit fields are sent. Prices and origin are not part of
              this form.
            </Info>
            {editableProductFields.map(([key, label]) =>
              key === "description" ? (
                <div className="field" key={key}>
                  <label htmlFor={`product-${key}`}>{label}</label>
                  <textarea
                    id={`product-${key}`}
                    rows={5}
                    value={productDraft[key] ?? ""}
                    onChange={event =>
                      setProductDraft(current => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                  />
                </div>
              ) : (
                <div className="field" key={key}>
                  <label htmlFor={`product-${key}`}>{label}</label>
                  <input
                    id={`product-${key}`}
                    value={productDraft[key] ?? ""}
                    onChange={event =>
                      setProductDraft(current => ({
                        ...current,
                        [key]: event.target.value,
                      }))
                    }
                  />
                </div>
              )
            )}
            <div className="modal-actions">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <RoleAction
                role={role}
                action="edit"
                type="submit"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="spin" size={16} />
                    Saving…
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    Save product
                  </>
                )}
              </RoleAction>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function ExportsScreen({
  store,
  storeId,
  role,
}: {
  store?: Store;
  storeId: string;
  role: Permission;
}) {
  const productsQuery = useApi<ProductsResponse>(
    `/products?storeId=${encodeURIComponent(storeId)}`
  );
  const count =
    productsQuery.data?.total ?? productsQuery.data?.products?.length ?? 0;
  return (
    <div className="tools-page">
      <ViewIntro view="exports" store={store}>
        <ArrowDownToLine size={20} className="header-icon" />
      </ViewIntro>
      <Info>
        Exports contain the current product records as a CSV download. Review
        the file in your store platform before applying any changes.
      </Info>
      <ScreenState
        query={productsQuery}
        empty={
          count === 0 ? (
            <Empty
              title="Nothing to export yet"
              description="Import products and approve a fix before creating an import-ready file."
              action={
                <button
                  className="btn secondary"
                  onClick={() => navigateTo("onboarding", storeId)}
                >
                  Import a catalog
                </button>
              }
            />
          ) : undefined
        }
      >
        <div className="tool-grid profile-grid export-grid">
          {PROFILE_OPTIONS.filter(
            profile =>
              profile.key === "shopify_csv" || profile.key === "woocommerce_csv"
          ).map(profile => (
            <article className="panel profile-card" key={profile.key}>
              <div className="profile-card-top">
                <span className="icon-tile">
                  <Table2 size={18} />
                </span>
                <Status tone="info">{count} products available</Status>
              </div>
              <h3>{profile.label}</h3>
              <p className="muted">
                {profile.description} Review the CSV before applying any changes
                to a store.
              </p>
              <a
                className={`btn primary full ${!can(role, "export") ? "disabled-link" : ""}`}
                aria-disabled={!can(role, "export")}
                title={
                  !can(role, "export") ? roleReason(role, "export") : undefined
                }
                href={
                  can(role, "export")
                    ? `/api/v1/exports/download?storeId=${encodeURIComponent(storeId)}&platform=${profile.key === "shopify_csv" ? "shopify" : "woocommerce"}`
                    : undefined
                }
                download
              >
                <Download size={16} />
                Download {profile.format}
              </a>
              {!can(role, "export") && (
                <small className="role-note">
                  {roleReason(role, "export")}
                </small>
              )}
            </article>
          ))}
        </div>
        <section className="panel export-check">
          <div className="icon-tile">
            <ClipboardCheck size={18} />
          </div>
          <div>
            <h2>Before you import</h2>
            <p className="muted">
              Review the downloaded CSV in your store platform before applying
              it. Sajja does not apply changes to the platform.
            </p>
          </div>
          <Status tone="info">Download only</Status>
        </section>
      </ScreenState>
    </div>
  );
}

function ReportsScreen({
  store,
  storeId,
  role,
}: {
  store?: Store;
  storeId: string;
  role: Permission;
}) {
  const queryClient = useQueryClient();
  const query = useApi<ReportsResponse>(
    `/reports?storeId=${encodeURIComponent(storeId)}`
  );
  const report = useMutation({
    mutationFn: () => api("/reports", { storeId }),
    onSuccess: () => {
      toast.success("Report generation started.");
      queryClient.invalidateQueries({
        queryKey: [`/reports?storeId=${storeId}`],
      });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const reports = query.data?.reports ?? [];
  return (
    <div className="tools-page">
      <ViewIntro view="reports" store={store}>
        <BarChart3 size={20} className="header-icon" />
      </ViewIntro>
      <section className="panel report-builder">
        <div>
          <span className="eyebrow">Monthly report</span>
          <h2>Make readiness understandable</h2>
          <p className="muted">
            A shareable summary of the current store snapshot, including
            blockers, feeds, and agent tests.
          </p>
        </div>
        <form
          className="inline-form"
          onSubmit={event => {
            event.preventDefault();
            report.mutate();
          }}
        >
          <RoleAction
            role={role}
            action="edit"
            type="submit"
            disabled={report.isPending}
          >
            {report.isPending ? (
              <>
                <Loader2 className="spin" size={16} />
                Generating…
              </>
            ) : (
              <>
                <Plus size={16} />
                Generate report
              </>
            )}
          </RoleAction>
        </form>
        {!can(role, "edit") && (
          <span className="role-note">{roleReason(role, "edit")}</span>
        )}
      </section>
      <section className="section-heading tools-section-gap">
        <div>
          <h2>Report history</h2>
          <p className="muted">
            Reports are generated from the current store snapshot.
          </p>
        </div>
      </section>
      <ScreenState
        query={query}
        empty={
          reports.length === 0 ? (
            <Empty
              title="No reports yet"
              description="Generate a report from the current store snapshot."
              action={
                <RoleAction
                  role={role}
                  action="edit"
                  onClick={() => report.mutate()}
                  disabled={report.isPending}
                >
                  {report.isPending ? "Generating…" : "Generate report"}
                </RoleAction>
              }
            />
          ) : undefined
        }
      >
        <div className="panel table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
          <table className="tools-table">
            <caption className="sr-only">Readiness reports</caption>
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">Status</th>
                <th scope="col">Created</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {reports.map(item => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.period || "—"}</strong>
                  </td>
                  <td>
                    <Status
                      tone={
                        item.status === "ready" || item.status === "completed"
                          ? "ready"
                          : item.status === "error"
                            ? "error"
                            : "todo"
                      }
                    >
                      {prettyKey(item.status || "queued")}
                    </Status>
                  </td>
                  <td>{displayDate(item.createdAt)}</td>
                  <td className="row-actions">
                    {item.downloadUrl && (
                      <a
                        className="btn ghost"
                        href={item.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Download size={16} />
                        Download HTML
                      </a>
                    )}
                    {item.shareUrl && (
                      <a
                        className="btn ghost"
                        href={item.shareUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ArrowRight size={16} />
                        Open share link
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScreenState>
    </div>
  );
}

function ActivityScreen({ storeId }: { storeId: string }) {
  const query = useApi<ActivityResponse>(
    `/activity?storeId=${encodeURIComponent(storeId)}`
  );
  const activity = query.data?.activity ?? [];
  return (
    <div className="tools-page">
      <ViewIntro view="activity" />
      <ScreenState
        query={query}
        empty={
          activity.length === 0 ? (
            <Empty
              title="Your activity log is clear"
              description="Actions such as imports, exports, approvals, and syncs will appear here."
            />
          ) : undefined
        }
      >
        <div className="panel activity-list">
          {activity.map(item => (
            <article className="activity-item" key={item.id}>
              <span className="activity-dot" aria-hidden="true" />
              <div>
                <strong>{item.text || "Workspace action"}</strong>
                <p className="muted">
                  {prettyKey(item.type) || "A workspace event was recorded."}
                </p>
                <small className="muted">{displayDate(item.createdAt)}</small>
              </div>
              <MoreHorizontal size={17} className="muted" />
            </article>
          ))}
        </div>
      </ScreenState>
    </div>
  );
}

function SettingsScreen({ user, role }: { user: User; role: Permission }) {
  const queryClient = useQueryClient();
  const query = useApi<SettingsResponse>("/settings");
  const [draft, setDraft] = useState<WorkspaceSettings>({
    theme: "light",
    emailNotifications: true,
  });
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (query.data?.settings && !hydrated) {
      setDraft({ ...draft, ...query.data.settings });
      setHydrated(true);
    }
  }, [query.data, hydrated]);
  const chooseTheme = (theme: WorkspaceSettings["theme"]) => {
    setDraft(current => ({ ...current, theme }));
    window.dispatchEvent(new CustomEvent("sajja-theme", { detail: { theme } }));
  };
  const save = useMutation({
    mutationFn: () => api("/settings", draft, "PATCH"),
    onSuccess: () => {
      toast.success("Settings saved.");
      window.dispatchEvent(
        new CustomEvent("sajja-theme", { detail: { theme: draft.theme } })
      );
      queryClient.invalidateQueries({ queryKey: ["/settings"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const logout = async () => {
    try {
      await api("/auth/logout", {}, "POST");
      window.location.href = "/login";
    } catch (error) {
      toast.error((error as Error).message);
    }
  };
  return (
    <div className="tools-page">
      <ViewIntro view="settings" />
      <ScreenState query={query}>
        <form
          className="settings-stack"
          onSubmit={event => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <section className="panel settings-section">
            <div className="section-heading">
              <div>
                <h2>Workspace appearance</h2>
                <p className="muted">
                  Quiet surfaces for long catalog sessions. Your preference
                  applies on the next render.
                </p>
              </div>
              <Palette size={20} className="header-icon" />
            </div>
            <div className="choice-grid" role="radiogroup" aria-label="Theme">
              <label
                className={`choice-card ${draft.theme === "light" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="theme"
                  value="light"
                  checked={draft.theme === "light"}
                  onChange={() => chooseTheme("light")}
                />
                <Sun size={18} />
                <span>
                  <strong>Light</strong>
                  <small className="muted">
                    Warm paper and clear surfaces.
                  </small>
                </span>
              </label>
              <label
                className={`choice-card ${draft.theme === "dark" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="theme"
                  value="dark"
                  checked={draft.theme === "dark"}
                  onChange={() => chooseTheme("dark")}
                />
                <Moon size={18} />
                <span>
                  <strong>Dark</strong>
                  <small className="muted">
                    Low-glare ink and night surfaces.
                  </small>
                </span>
              </label>
              <label
                className={`choice-card ${draft.theme === "system" ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name="theme"
                  value="system"
                  checked={draft.theme === "system"}
                  onChange={() => chooseTheme("system")}
                />
                <Settings2 size={18} />
                <span>
                  <strong>System</strong>
                  <small className="muted">
                    Follow your device preference.
                  </small>
                </span>
              </label>
            </div>
          </section>
          <section className="panel settings-section">
            <div className="section-heading">
              <div>
                <h2>Notifications</h2>
                <p className="muted">
                  Keep important job outcomes visible without adding noise.
                </p>
              </div>
              <Activity size={20} className="header-icon" />
            </div>
            <label className="setting-row">
              <span>
                <strong>Email notifications</strong>
                <small className="muted">
                  Get import, feed, and report completion updates.
                </small>
              </span>
              <input
                type="checkbox"
                checked={Boolean(draft.emailNotifications)}
                onChange={event =>
                  setDraft(current => ({
                    ...current,
                    emailNotifications: event.target.checked,
                  }))
                }
              />
            </label>
          </section>
          <section className="panel settings-section account-section">
            <div>
              <h2>Account</h2>
              <p className="muted">
                Signed in as {user.email}. Role: {prettyKey(role)}.
              </p>
            </div>
            <Button variant="secondary" type="button" onClick={logout}>
              <LogOut size={16} />
              Log out
            </Button>
          </section>
          <div className="settings-actions">
            <span className="muted">Changes are saved explicitly.</span>
            <RoleAction
              role={role}
              action="owner"
              type="submit"
              disabled={save.isPending}
            >
              {save.isPending ? (
                <>
                  <Loader2 className="spin" size={16} />
                  Saving…
                </>
              ) : (
                <>
                  <Check size={16} />
                  Save settings
                </>
              )}
            </RoleAction>
          </div>
          {!can(role, "owner") && (
            <div className="role-note">{roleReason(role, "owner")}</div>
          )}
        </form>
      </ScreenState>
    </div>
  );
}

function TeamScreen({ role }: { role: Permission }) {
  const queryClient = useQueryClient();
  const query = useApi<TeamResponse>("/team");
  const [email, setEmail] = useState("");
  const [memberRole, setMemberRole] = useState("catalog_editor");
  const invite = useMutation({
    mutationFn: () =>
      api("/team/invite", { email: email.trim(), role: memberRole }),
    onSuccess: () => {
      toast.success("Invite sent.");
      setEmail("");
      queryClient.invalidateQueries({ queryKey: ["/team"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const members = query.data?.members ?? [];
  return (
    <div className="tools-page">
      <ViewIntro view="team">
        <Users size={20} className="header-icon" />
      </ViewIntro>
      <section className="panel invite-panel">
        <div>
          <h2>Invite a teammate</h2>
          <p className="muted">
            Give the right access without asking for more than the job needs.
          </p>
        </div>
        <form
          className="inline-form"
          onSubmit={event => {
            event.preventDefault();
            if (!email.trim()) {
              toast.error("Enter an email address.");
              return;
            }
            invite.mutate();
          }}
        >
          <div className="field field-grow">
            <label htmlFor="invite-email">Email address</label>
            <input
              id="invite-email"
              type="email"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="name@brand.com"
            />
          </div>
          <div className="field">
            <label htmlFor="invite-role">Role</label>
            <select
              id="invite-role"
              value={memberRole}
              onChange={event => setMemberRole(event.target.value)}
            >
              <option value="catalog_editor">Catalog editor</option>
              <option value="compliance_reviewer">Compliance reviewer</option>
              <option value="viewer">Viewer</option>
              <option value="owner">Owner</option>
            </select>
          </div>
          <RoleAction
            role={role}
            action="team"
            type="submit"
            disabled={invite.isPending}
          >
            {invite.isPending ? (
              <Loader2 className="spin" size={16} />
            ) : (
              <UserPlus size={16} />
            )}
            Invite
          </RoleAction>
        </form>
        {!can(role, "team") && (
          <span className="role-note">{roleReason(role, "team")}</span>
        )}
      </section>
      <section className="section-heading tools-section-gap">
        <div>
          <h2>Workspace members</h2>
          <p className="muted">Roles are enforced on every backend request.</p>
        </div>
      </section>
      <ScreenState
        query={query}
        empty={
          members.length === 0 ? (
            <Empty
              title="No teammates yet"
              description="Invite the people who review, edit, and publish your catalog."
            />
          ) : undefined
        }
      >
        <div className="panel table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
          <table className="tools-table">
            <caption className="sr-only">Workspace members</caption>
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {members.map(member => (
                <tr key={member.id}>
                  <td>
                    <strong>
                      {member.name || member.email || "Unnamed member"}
                    </strong>
                    <small className="muted block">{member.email}</small>
                  </td>
                  <td>{prettyKey(member.role)}</td>
                  <td>
                    <Status
                      tone={member.status === "active" ? "ready" : "todo"}
                    >
                      {prettyKey(member.status || "invited")}
                    </Status>
                  </td>
                  <td>{displayDate(member.lastSeen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScreenState>
    </div>
  );
}

function OnboardingScreen({
  stores,
  role,
  selectedStoreId,
}: {
  stores: Store[];
  role: Permission;
  selectedStoreId: string;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("shopify");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [createdStoreId, setCreatedStoreId] = useState(selectedStoreId);
  const [step, setStep] = useState(stores.length ? 2 : 1);
  const [saving, setSaving] = useState(false);
  const createAndImport = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !url.trim()) {
      toast.error("Add a store name and storefront URL.");
      return;
    }
    setSaving(true);
    try {
      const created = await api<{ store?: Store; id?: string }>(
        "/stores",
        { name: name.trim(), platform, url: url.trim() },
        "POST"
      );
      const nextId = String(created.store?.id ?? created.id ?? "");
      if (!nextId)
        throw new Error("The store was created but no store ID was returned.");
      setCreatedStoreId(nextId);
      setStep(2);
      queryClient.invalidateQueries({ queryKey: ["/stores"] });
      if (file) {
        const csv = await file.text();
        await api(
          "/imports",
          { storeId: nextId, source: platform, csv },
          "POST"
        );
        toast.success("Store created and CSV import started.");
        setStep(3);
        queryClient.invalidateQueries({
          queryKey: [`/products?storeId=${nextId}`],
        });
      } else {
        toast.success("Store created. You can import a CSV next.");
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const importFile = async () => {
    if (!file || !createdStoreId) {
      toast.error("Choose a CSV file first.");
      return;
    }
    setSaving(true);
    try {
      await api(
        "/imports",
        { storeId: createdStoreId, source: platform, csv: await file.text() },
        "POST"
      );
      toast.success("CSV import started.");
      setStep(3);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="tools-page">
      <ViewIntro view="onboarding">
        <Sparkles size={20} className="header-icon" />
      </ViewIntro>
      <section className="onboarding-hero">
        <div>
          <span className="eyebrow">First value in under a minute</span>
          <h2>Bring one catalog onto the shelf.</h2>
          <p className="muted">
            Add only what Sajja needs to read your products. Country of origin
            stays empty until a person enters it.
          </p>
        </div>
        <div
          className="step-indicator"
          aria-label={`Onboarding step ${step} of 3`}
        >
          {[1, 2, 3].map(number => (
            <span className={step >= number ? "active" : ""} key={number}>
              {number}
            </span>
          ))}
        </div>
      </section>
      <section className="panel onboarding-panel">
        {step === 1 && (
          <form className="onboarding-form" onSubmit={createAndImport}>
            <div className="field">
              <label htmlFor="store-name">
                Store name <span className="required">*</span>
              </label>
              <input
                id="store-name"
                required
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder="Hampi Handloom"
              />
            </div>
            <div className="field">
              <label htmlFor="store-platform">
                Platform <span className="required">*</span>
              </label>
              <div className="choice-grid compact">
                <label
                  className={`choice-card ${platform === "shopify" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="platform"
                    value="shopify"
                    checked={platform === "shopify"}
                    onChange={() => setPlatform("shopify")}
                  />
                  <span>
                    <strong>Shopify</strong>
                    <small className="simulated-badge">Simulated adapter</small>
                  </span>
                </label>
                <label
                  className={`choice-card ${platform === "woocommerce" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="platform"
                    value="woocommerce"
                    checked={platform === "woocommerce"}
                    onChange={() => setPlatform("woocommerce")}
                  />
                  <span>
                    <strong>WooCommerce</strong>
                    <small className="simulated-badge">Simulated adapter</small>
                  </span>
                </label>
              </div>
            </div>
            <div className="field">
              <label htmlFor="store-url">
                Storefront URL <span className="required">*</span>
              </label>
              <input
                id="store-url"
                type="url"
                required
                value={url}
                onChange={event => setUrl(event.target.value)}
                placeholder="https://example.com"
              />
              <small className="muted">
                Used to identify storefront pages. It does not fill legal
                declarations.
              </small>
            </div>
            <div className="field">
              <label htmlFor="catalog-file">Product CSV (optional)</label>
              <input
                id="catalog-file"
                type="file"
                accept=".csv,text/csv"
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFile(event.target.files?.[0] ?? null)
                }
              />
              <small className="muted">
                Upload a Shopify or WooCommerce export. The file is read in your
                browser before it is sent.
              </small>
            </div>
            <RoleAction
              role={role}
              action="owner"
              type="submit"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="spin" size={16} />
                  Creating store…
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Create store and continue
                </>
              )}
            </RoleAction>
            {!can(role, "owner") && (
              <span className="role-note">{roleReason(role, "owner")}</span>
            )}
          </form>
        )}
        {step === 2 && (
          <div className="onboarding-next">
            <div className="success-mark">
              <Check size={22} />
            </div>
            <h2>Store ready for its first read.</h2>
            <p className="muted">
              Choose a CSV export now, or return to this step later. The
              simulated adapter is clearly labelled and never calls a live
              platform API.
            </p>
            <div className="field">
              <label htmlFor="next-catalog-file">Product CSV</label>
              <input
                id="next-catalog-file"
                type="file"
                accept=".csv,text/csv"
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFile(event.target.files?.[0] ?? null)
                }
              />
            </div>
            <div className="modal-actions">
              <button
                className="btn secondary"
                onClick={() => navigateTo("feeds", createdStoreId)}
              >
                Skip to workspace
              </button>
              <RoleAction
                role={role}
                action="import"
                disabled={saving || !file}
                onClick={importFile}
              >
                {saving ? (
                  <Loader2 className="spin" size={16} />
                ) : (
                  <ArrowRight size={16} />
                )}
                Start import
              </RoleAction>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="onboarding-next">
            <div className="success-mark">
              <Check size={22} />
            </div>
            <h2>Your import is on its way.</h2>
            <p className="muted">
              Sajja will map the file, calculate readiness, and keep any unknown
              attribute or origin field empty for review.
            </p>
            <div className="onboarding-links">
              <button
                className="btn primary"
                onClick={() => navigateTo("exports", createdStoreId)}
              >
                View exports
              </button>
              <button
                className="btn secondary"
                onClick={() => navigateTo("declarations", createdStoreId)}
              >
                Review declarations
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function DesignSystemScreen() {
  return (
    <div className="tools-page">
      <ViewIntro view="design-system">
        <Palette size={20} className="header-icon" />
      </ViewIntro>
      <section className="design-intro">
        <p className="display-line">Shelf ready.</p>
        <p className="muted">
          A quiet stockroom for structured product data: warm paper, crisp
          labels, indigo actions, jade readiness, and turmeric work to do.
        </p>
      </section>
      <div className="tool-grid design-grid">
        <section className="panel">
          <h2>Colour tokens</h2>
          <div className="swatch-list">
            {[
              ["--paper", "Warm paper"],
              ["--surface", "Surface"],
              ["--primary", "Indigo action"],
              ["--ready", "Jade ready"],
              ["--todo", "Turmeric review"],
              ["--error", "Blocking issue"],
            ].map(([token, label]) => (
              <div className="swatch" key={token}>
                <span
                  className="swatch-color"
                  style={{ background: `var(${token})` }}
                />
                <span>
                  <strong>{label}</strong>
                  <small className="mono">{token}</small>
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Component states</h2>
          <div className="component-row">
            <Status tone="ready">Accepted</Status>
            <Status tone="todo">Needs review</Status>
            <Status tone="error">Blocking</Status>
            <ScoreTag score={92} />
            <ScoreTag score={64} />
          </div>
          <div className="component-row">
            <Button>Primary action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Quiet</Button>
          </div>
          <Info>
            Every state names itself; colour is never the only signal.
          </Info>
        </section>
        <section className="panel type-specimen">
          <h2>Type system</h2>
          <p className="serif-specimen">Instrument Serif for titles</p>
          <p>Instrument Sans for the interface and helper copy.</p>
          <p className="mono">IBM Plex Mono · SKUs · ₹1,499 · GTINs</p>
        </section>
        <section className="panel">
          <h2>Motion principles</h2>
          <ul className="plain-list">
            <li>
              <Check size={16} />
              Tidy, quick transitions under 0.6s.
            </li>
            <li>
              <Check size={16} />
              Reduce motion when the user asks.
            </li>
            <li>
              <Check size={16} />
              Never animate while editing a dense grid.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

function AboutScreen() {
  return (
    <div className="tools-page">
      <ViewIntro view="about">
        <BookOpen size={20} className="header-icon" />
      </ViewIntro>
      <section className="about-hero panel">
        <div className="about-mark">
          <TagMark />
        </div>
        <div>
          <span className="eyebrow">Sajja · सज्ज · ಸಜ್ಜ</span>
          <h2>Ready means honest.</h2>
          <p className="muted">
            Sajja helps online stores make product information legible to AI
            shopping agents without inventing facts. Unknown stays empty until a
            person can stand behind it.
          </p>
        </div>
      </section>
      <div className="tool-grid about-grid">
        <section className="panel">
          <h2>What is simulated</h2>
          <p className="muted">
            Shopping agents, Shopify adapters, and WooCommerce adapters are
            simulated. They are always labelled so a test never looks like a
            live partner connection.
          </p>
          <div className="stack">
            <Status tone="info">Simulated shopping agents</Status>
            <Status tone="info">Simulated platform adapters</Status>
            <Status tone="ready">No payments or checkout</Status>
          </div>
        </section>
        <section className="panel">
          <h2>Data principles</h2>
          <ul className="plain-list">
            <li>
              <ShieldCheck size={16} />
              Legal declarations require a person.
            </li>
            <li>
              <ShieldCheck size={16} />
              Country of origin is never auto-filled.
            </li>
            <li>
              <ShieldCheck size={16} />
              Price changes require Owner approval.
            </li>
          </ul>
        </section>
      </div>
      <footer className="about-credit">
        <Credit />
        <p className="muted">
          Sajja prepares catalog data for discovery; it does not take or process
          payments.
        </p>
      </footer>
    </div>
  );
}
function TagMark() {
  return (
    <span className="about-tag" aria-hidden="true">
      <span />
    </span>
  );
}

function AdminScreen({ stores }: { stores: Store[] }) {
  return (
    <div className="tools-page">
      <ViewIntro view="admin">
        <Settings2 size={20} className="header-icon" />
      </ViewIntro>
      <Info>
        Platform admin controls are intentionally separate from store workspace
        actions. Changes here should be audited by the backend.
      </Info>
      <div className="admin-grid">
        <section className="panel admin-hero">
          <div className="icon-tile">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span className="eyebrow">Platform operations</span>
            <h2>Keep the catalog system trustworthy.</h2>
            <p className="muted">
              Review tenant boundaries, feed profile versions, simulator health,
              and job outcomes without mixing them into a store's day-to-day
              work.
            </p>
          </div>
        </section>
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Accessible stores</h2>
              <p className="muted">
                The backend remains the source of truth for tenant scope.
              </p>
            </div>
            <span className="figure-number">{stores.length}</span>
          </div>
          {stores.length === 0 ? (
            <p className="muted">No stores are visible to this admin.</p>
          ) : (
            <ul className="plain-list">
              {stores.map(store => (
                <li key={store.id}>
                  <StoreIcon size={16} />
                  <span>
                    <strong>{store.name}</strong>
                    <small className="muted">
                      {store.platform} · {store.productCount ?? 0} products
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel">
          <h2>Admin surfaces</h2>
          <div className="admin-links">
            <span>
              <Code2 size={16} />
              Category schemas
            </span>
            <span>
              <FileCheck2 size={16} />
              Feed profiles
            </span>
            <span>
              <TestTube2 size={16} />
              Agent simulators
            </span>
            <span>
              <Activity size={16} />
              Queue and audit log
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Tools({ view, storeId, user }: ToolsProps) {
  const storesQuery = useApi<StoresResponse>("/stores");
  const stores = storesQuery.data?.stores ?? [];
  const selectedStoreId =
    storeId && storeId !== "all" ? storeId : String(stores[0]?.id ?? "");
  const selectedStore =
    stores.find(store => String(store.id) === selectedStoreId) ?? stores[0];
  const role = roleOf(user);
  useEffect(() => {
    document.title = `${VIEW_LABELS[view] || "Tools"} · Sajja`;
  }, [view]);
  if (view === "about") return <AboutScreen />;
  if (view === "design-system") return <DesignSystemScreen />;
  if (view === "onboarding")
    return (
      <OnboardingScreen
        stores={stores}
        role={role}
        selectedStoreId={selectedStoreId}
      />
    );
  if (storesQuery.isLoading)
    return (
      <div className="tools-page">
        <Loading />
      </div>
    );
  if (storesQuery.isError)
    return (
      <div className="tools-page">
        <ErrorState
          error={storesQuery.error as Error}
          retry={storesQuery.refetch}
        />
      </div>
    );
  if (view === "admin")
    return role === "platform_admin" ? (
      <AdminScreen stores={stores} />
    ) : (
      <div className="tools-page">
        <ViewIntro view="admin" />
        <Empty
          title="Admin access required"
          description={roleReason(role, "admin")}
        />
      </div>
    );
  if (!selectedStoreId)
    return (
      <div className="tools-page">
        <Empty
          title="Add a store to begin"
          description="Your workspace has no store yet. Add one so Sajja can read its catalog."
          action={
            <button
              className="btn primary"
              onClick={() => navigateTo("onboarding", "")}
            >
              Add your first store
            </button>
          }
        />
      </div>
    );
  switch (view) {
    case "feeds":
      return (
        <FeedsScreen
          store={selectedStore}
          storeId={selectedStoreId}
          role={role}
        />
      );
    case "agent-tests":
      return (
        <AgentTestsScreen
          store={selectedStore}
          storeId={selectedStoreId}
          role={role}
        />
      );
    case "declarations":
      return (
        <DeclarationsScreen
          store={selectedStore}
          storeId={selectedStoreId}
          role={role}
        />
      );
    case "exports":
      return (
        <ExportsScreen
          store={selectedStore}
          storeId={selectedStoreId}
          role={role}
        />
      );
    case "reports":
      return (
        <ReportsScreen
          store={selectedStore}
          storeId={selectedStoreId}
          role={role}
        />
      );
    case "settings":
      return <SettingsScreen user={user} role={role} />;
    case "activity":
      return <ActivityScreen storeId={selectedStoreId} />;
    case "team":
      return <TeamScreen role={role} />;
    default:
      return (
        <div className="tools-page">
          <ViewIntro view="feeds" store={selectedStore} />
          <Empty
            title="Choose a workspace tool"
            description="Use the workspace navigation to open feeds, tests, declarations, exports, reports, settings, activity, or team."
          />
        </div>
      );
  }
}

/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { useState, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ArrowRight,
  Plus,
  Download,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Undo2,
  ArrowDown,
  Pencil,
  AlertTriangle,
  ShieldCheck,
  ArrowUpRight,
  Package,
  Table2,
  ArrowUpDown,
} from "lucide-react";
import { toast } from "sonner";
import { useApi, api, money, Product, User, Store } from "@/lib/api";
import {
  PageHeader,
  Button,
  Loading,
  ErrorState,
  Empty,
  ScoreTag,
  Status,
  Modal,
  Info,
} from "@/components/SajjaUI";
import { StoreCard } from "./Dashboard";
export default function Catalog({
  view,
  storeId,
  user,
  productId,
}: {
  view: string;
  storeId: string;
  user: User;
  productId?: string;
}) {
  if (view === "products") return <ProductDetail id={productId!} user={user} />;
  if (view === "stores") return <Stores />;
  if (view === "issues") return <Issues storeId={storeId} />;
  return <Products view={view} storeId={storeId} user={user} />;
}
function Stores() {
  const q = useApi<{ stores: Store[] }>("/stores");
  return (
    <>
      <PageHeader
        title="A place for every store."
        description="Your catalogs, organised in one workspace."
      >
        <Link to="/app/onboarding" className="btn primary">
          <Plus size={16} />
          Add a store
        </Link>
      </PageHeader>
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorState error={q.error} retry={() => q.refetch()} />
      ) : (
        <div className="store-grid">
          {q.data.stores.map(s => (
            <StoreCard key={s.id} store={s} />
          ))}
        </div>
      )}
      <div style={{ marginTop: "var(--s24)" }}>
        <Info>
          Store APIs are simulated. Import your own CSV to work with a real
          catalog; download approved changes to write back.
        </Info>
      </div>
    </>
  );
}
function Issues({ storeId }: { storeId: string }) {
  const q = useApi<any>("/dashboard?storeId=" + storeId);
  return (
    <>
      <PageHeader
        title="Find the gaps. Make them smaller."
        description="Issues ranked by the number of products affected."
      >
        <Link to="/app/grid" className="btn primary">
          <Table2 size={16} />
          Open bulk-edit grid
        </Link>
      </PageHeader>
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorState error={q.error} retry={() => q.refetch()} />
      ) : (
        <div className="panel">
          {q.data.issues?.map((i: any) => (
            <div className="issue-row" key={i.key}>
              <span
                className={
                  "issue-icon " + (i.severity === "blocking" ? "" : "todo")
                }
              >
                <AlertTriangle size={18} />
              </span>
              <div>
                <h3>{i.title}</h3>
                <p>
                  {i.description ??
                    (i.severity === "blocking"
                      ? "These products stay out of generated feeds until this is resolved."
                      : "A clearer catalog starts with these missing details.")}
                </p>
              </div>
              <Status tone={i.severity === "blocking" ? "error" : "todo"}>
                {i.count} products
              </Status>
              <Link
                to={
                  i.key.includes("declaration")
                    ? "/app/declarations"
                    : "/app/grid"
                }
                className="btn secondary"
              >
                Fix in grid <ArrowRight size={15} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
function Products({
  view,
  storeId,
  user,
}: {
  view: string;
  storeId: string;
  user: User;
}) {
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [page, setPage] = useState(1);
  const [cards, setCards] = useState(window.innerWidth < 768);
  const [selected, setSelected] = useState<string[]>([]);
  const [bulk, setBulk] = useState(false);
  const [field, setField] = useState("material");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [batch, setBatch] = useState<number | string | undefined>();
  const [sorting, setSorting] = useState<SortingState>([]);
  const qc = useQueryClient();
  const q = useApi<{ products: Product[]; total: number }>(
    "/products?storeId=" +
      storeId +
      "&search=" +
      encodeURIComponent(search) +
      "&category=" +
      category +
      "&status=" +
      status +
      "&page=" +
      page +
      "&limit=50"
  );
  const editable = ["owner", "catalog_editor"].includes(user.role);
  const grid = view === "grid";
  const products = q.data?.products ?? [];
  const total = q.data?.total ?? 0;
  function toggle(id: string) {
    setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  }
  async function save(id: string, field: string, value: string) {
    try {
      await api("/products/" + id, { field, value }, "PATCH");
      toast.success("Change saved to your catalog.");
      qc.invalidateQueries();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  async function apply() {
    if (!selected.length || !value) return;
    setBusy(true);
    try {
      const d = await api("/bulk", { ids: selected, field, value });
      setBatch(d.batchId ?? d.id ?? d.undoToken);
      toast.success("Changes saved. You can undo this batch.");
      setBulk(false);
      qc.invalidateQueries();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        id: "select",
        header: () => (
          <input
            type="checkbox"
            aria-label="Select all visible products"
            checked={!!products.length && selected.length === products.length}
            onChange={() =>
              setSelected(
                selected.length === products.length
                  ? []
                  : products.map(p => p.id)
              )
            }
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={"Select " + row.original.title}
            checked={selected.includes(row.original.id)}
            onChange={() => toggle(row.original.id)}
          />
        ),
      },
      {
        accessorKey: "title",
        header: "Product",
        cell: ({ row }) => (
          <Link
            to={"/app/products/" + row.original.id}
            className="table-product"
          >
            <img src={row.original.image} width="40" height="40" alt="" />
            <div>
              <h3 title={row.original.title}>{row.original.title}</h3>
              {!grid && <p>{row.original.sku}</p>}
            </div>
          </Link>
        ),
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => (
          <span className="muted">{row.original.category}</span>
        ),
      },
      ...(grid
        ? [
            {
              accessorKey: "sku",
              header: "SKU",
              cell: ({ row }: any) => (
                <span className="mono">{row.original.sku}</span>
              ),
            },
            {
              accessorKey: "material",
              header: "Material",
              cell: ({ row }: any) => (
                <EditableCell
                  product={row.original}
                  field="material"
                  disabled={!editable}
                  save={save}
                />
              ),
            },
            {
              accessorKey: "color",
              header: "Colour",
              cell: ({ row }: any) => (
                <EditableCell
                  product={row.original}
                  field="color"
                  disabled={!editable}
                  save={save}
                />
              ),
            },
            {
              accessorKey: "size",
              header: "Size",
              cell: ({ row }: any) => (
                <EditableCell
                  product={row.original}
                  field="size"
                  disabled={!editable}
                  save={save}
                />
              ),
            },
          ]
        : []),
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => (
          <span className="mono">{money(row.original.price)}</span>
        ),
      },
      {
        accessorKey: "score",
        header: "Readiness",
        cell: ({ row }) => <ScoreTag score={row.original.score} />,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Status
            tone={
              row.original.blocking
                ? "error"
                : row.original.score >= 85
                  ? "ready"
                  : "todo"
            }
          >
            {row.original.blocking
              ? "Blocked"
              : row.original.score >= 85
                ? "Agent-ready"
                : "Needs attention"}
          </Status>
        ),
      },
    ],
    [products, selected, editable, grid]
  );
  const table = useReactTable({
    data: products,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const rows = table.getRowModel().rows;
  return (
    <>
      <PageHeader
        eyebrow="YOUR CATALOG, IN CLEAR VIEW"
        title={
          grid ? "A little order. At any scale." : "Good products. Better data."
        }
        description={
          grid
            ? "Edit structured facts, review your changes and undo a saved batch."
            : total.toLocaleString() +
              " products. Find the gaps, then make them ready."
        }
      >
        <Link to="/app/exports" className="btn secondary">
          <Download size={15} />
          Export changes
        </Link>
        {editable && (
          <Link to="/app/onboarding" className="btn primary">
            <Plus size={16} />
            Import catalog
          </Link>
        )}
      </PageHeader>
      <div className="toolbar">
        <label className="search-input">
          <Search size={16} />
          <input
            aria-label="Search products"
            placeholder="Search products, titles or SKUs…"
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <select
          className="control"
          aria-label="Filter by category"
          value={category}
          onChange={e => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          <option value="apparel">Apparel</option>
          <option value="home">Home</option>
          <option value="packaged-food">Packaged food</option>
        </select>
        <select
          className="control"
          aria-label="Filter by status"
          value={status}
          onChange={e => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All readiness</option>
          <option value="ready">Agent-ready</option>
          <option value="blocking">Blocking issues</option>
          <option value="suggestions">Has suggestions</option>
        </select>
        {!grid && (
          <div className="segmented">
            <button
              className={!cards ? "active" : ""}
              aria-label="Table view"
              onClick={() => setCards(false)}
            >
              <List size={16} />
            </button>
            <button
              className={cards ? "active" : ""}
              aria-label="Card view"
              onClick={() => setCards(true)}
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        )}
        {grid && (
          <Button
            variant="secondary"
            disabled={!editable || !selected.length}
            title={
              !editable
                ? "Only an Owner or Catalog editor can edit"
                : "Select products first"
            }
            onClick={() => setBulk(true)}
          >
            <ArrowDown size={15} />
            Fill down
          </Button>
        )}
        {grid && batch && (
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await api("/bulk/undo", { batchId: batch });
                setBatch(undefined);
                qc.invalidateQueries();
                toast.success("Batch undone.");
              } catch (e) {
                toast.error((e as Error).message);
              }
            }}
          >
            <Undo2 size={15} />
            Undo
          </Button>
        )}
      </div>
      {selected.length > 0 && (
        <div className="bulk-actions">
          <strong>{selected.length} selected</strong>
          {editable && (
            <Button variant="secondary" onClick={() => setBulk(true)}>
              <Pencil size={14} />
              Edit selected
            </Button>
          )}
          <Button variant="ghost" onClick={() => setSelected([])}>
            Clear selection
          </Button>
        </div>
      )}
      {grid && (
        <div style={{ marginBottom: "var(--s16)" }}>
          <Info>
            Click a cell to edit. Enter or leave the cell to save. Prices and
            legal declarations require explicit approval in their own review
            forms.
          </Info>
        </div>
      )}
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorState error={q.error} retry={() => q.refetch()} />
      ) : !products.length ? (
        <Empty
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                setStatus("");
                setCategory("");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : cards && !grid ? (
        <div className="product-grid">
          {products.map(p => (
            <Link
              className="product-card"
              key={p.id}
              to={"/app/products/" + p.id}
            >
              <div className="product-card-image">
                <img
                  src={p.image}
                  alt={p.title}
                  width="240"
                  height="240"
                  loading="lazy"
                />
                <ScoreTag score={p.score} />
              </div>
              <div className="product-card-body">
                <h3>{p.title}</h3>
                <span className="mono muted">{p.sku}</span>
                <div>
                  <span className="mono">{money(p.price)}</span>
                  <Status
                    tone={
                      p.blocking ? "error" : p.score >= 85 ? "ready" : "todo"
                    }
                  >
                    {p.blocking
                      ? "Blocked"
                      : p.score >= 85
                        ? "Ready"
                        : "Review"}
                  </Status>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable catalog table">
          <table className={grid ? "bulk-table" : ""}>
            <caption className="sr-only">
              {grid ? "Editable product facts" : "Catalog products"}
            </caption>
            <thead>
              {table.getHeaderGroups().map(h => (
                <tr key={h.id}>
                  {h.headers.map(c => (
                    <th
                      key={c.id}
                      scope="col"
                      className={c.id === "price" ? "numeric" : ""}
                    >
                      {c.column.getCanSort() ? (
                        <button
                          onClick={c.column.getToggleSortingHandler()}
                          style={{
                            display: "flex",
                            gap: "var(--s8)",
                            alignItems: "center",
                            background: "none",
                            border: 0,
                            color: "inherit",
                            padding: 0,
                          }}
                        >
                          {flexRender(
                            c.column.columnDef.header,
                            c.getContext()
                          )}
                          <ArrowUpDown size={11} />
                        </button>
                      ) : (
                        flexRender(c.column.columnDef.header, c.getContext())
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {rows.map(row => (
                <tr
                  key={row.id}
                  style={
                    selected.includes(row.original.id)
                      ? { background: "var(--primary-tint)" }
                      : undefined
                  }
                >
                  {row.getVisibleCells().map(cell => (
                    <td
                      key={cell.id}
                      className={cell.column.id === "price" ? "numeric" : ""}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pagination">
        <span>
          {total ? (page - 1) * 50 + 1 + "–" + Math.min(page * 50, total) : "0"}{" "}
          of {total.toLocaleString()} products
        </span>
        <div>
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => {
              setPage(p => p - 1);
              setSelected([]);
            }}
          >
            <ChevronLeft size={15} />
            Previous
          </Button>
          <span>Page {page}</span>
          <Button
            variant="secondary"
            disabled={page * 50 >= total}
            onClick={() => {
              setPage(p => p + 1);
              setSelected([]);
            }}
          >
            Next <ChevronRight size={15} />
          </Button>
        </div>
      </div>
      {bulk && (
        <Modal title="Edit selected products" onClose={() => setBulk(false)}>
          <p className="small muted" style={{ marginBottom: "var(--s24)" }}>
            Apply one value to {selected.length} selected products. Confirm
            facts from your own catalog before saving.
          </p>
          <div className="field">
            <label htmlFor="bulk-field">Field</label>
            <select
              id="bulk-field"
              value={field}
              onChange={e => setField(e.target.value)}
            >
              <option value="material">Material</option>
              <option value="color">Colour</option>
              <option value="size">Size</option>
              <option value="title">Title</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="bulk-value">New accepted value</label>
            <input
              id="bulk-value"
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder="Enter a fact you have verified"
            />
            <small>
              Source will be recorded as person. This batch can be undone.
            </small>
          </div>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setBulk(false)}>
              Cancel
            </Button>
            <Button disabled={busy || !value} onClick={apply}>
              {busy ? "Saving…" : "Save " + selected.length + " changes"}
              <Check size={16} />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
function EditableCell({
  product,
  field,
  disabled,
  save,
}: {
  product: Product;
  field: keyof Product;
  disabled: boolean;
  save: (id: string, field: string, value: string) => void;
}) {
  const original = String(product[field] ?? "");
  const [value, setValue] = useState(original);
  const cancelNextBlur = useRef(false);
  return (
    <input
      className={"cell-input " + (value !== original ? "edited" : "")}
      aria-label={field + " for " + product.title}
      disabled={disabled}
      value={value}
      placeholder="Unknown"
      onChange={e => setValue(e.target.value)}
      onBlur={() => {
        if (cancelNextBlur.current) {
          cancelNextBlur.current = false;
          return;
        }
        if (value !== original) save(product.id, field, value);
      }}
      onKeyDown={e => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          cancelNextBlur.current = true;
          setValue(original);
          e.currentTarget.blur();
        }
      }}
    />
  );
}
function ProductDetail({ id, user }: { id: string; user: User }) {
  const q = useApi<{ product: Product }>("/products/" + id);
  const qc = useQueryClient();
  const [edit, setEdit] = useState(false);
  const [field, setField] = useState("title");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const editable = ["owner", "catalog_editor"].includes(user.role);
  async function mutation(path: string, body?: unknown, method?: string) {
    setBusy(true);
    try {
      await api(path, body, method);
      qc.invalidateQueries();
      toast.success("Your catalog has been updated.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (q.isPending) return <Loading />;
  if (q.isError)
    return <ErrorState error={q.error} retry={() => q.refetch()} />;
  const p = q.data.product;
  return (
    <>
      <Link
        to="/app/catalog"
        className="text-link"
        style={{ marginBottom: "var(--s20)" }}
      >
        <ChevronLeft size={14} />
        Back to catalog
      </Link>
      <PageHeader
        eyebrow={p.sku}
        title={p.title}
        description={
          p.category + " · " + money(p.price) + " · " + p.stock + " in stock"
        }
      >
        {editable && (
          <Button
            variant="primary"
            disabled={busy}
            onClick={() => mutation("/products/" + id + "/extract", {})}
          >
            <Sparkles size={16} />
            Extract attributes
          </Button>
        )}
      </PageHeader>
      <div className="product-detail-layout">
        <aside>
          <div className="detail-photo">
            <img src={p.image} width="300" height="300" alt={p.title} />
          </div>
          <div className="detail-score">
            <ScoreTag score={p.score} large />
            <Status
              tone={p.blocking ? "error" : p.score >= 85 ? "ready" : "todo"}
            >
              {p.blocking
                ? "Blocked"
                : p.score >= 85
                  ? "Agent-ready"
                  : "Needs work"}
            </Status>
          </div>
          <div style={{ marginTop: "var(--s24)" }}>
            <Info>
              Agent-ready means 85 / 100 or higher, with no blocking issue.
            </Info>
          </div>
        </aside>
        <div className="detail-panel">
          <section className="panel">
            <div className="section-heading">
              <h2>The facts, as they stand.</h2>
              {editable && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setValue(p.title);
                    setEdit(true);
                  }}
                >
                  <Pencil size={14} />
                  Edit facts
                </Button>
              )}
            </div>
            <div className="detail-facts">
              {[
                { label: "Material", value: p.material },
                { label: "Colour", value: p.color },
                { label: "Size", value: p.size },
                { label: "Country of origin", value: p.origin },
                { label: "Price", value: money(p.price) },
                {
                  label: "Availability",
                  value: p.stock > 0 ? "In stock" : "Out of stock",
                },
              ].map(f => (
                <div key={f.label}>
                  <label>{f.label}</label>
                  <strong
                    style={!f.value ? { color: "var(--todo)" } : undefined}
                  >
                    {f.value || "Needs your input"}
                  </strong>
                </div>
              ))}
            </div>
            <p
              className="small"
              style={{
                marginTop: "var(--s24)",
                paddingTop: "var(--s20)",
                borderTop: "1px solid var(--line)",
              }}
            >
              {p.description.replace(/<[^>]*>/g, "")}
            </p>
          </section>
          <section className="panel">
            <div className="section-heading">
              <div>
                <h2>A few facts worth reviewing.</h2>
                <p className="panel-subtitle">
                  Suggestions with their source and evidence
                </p>
              </div>
              <Sparkles size={18} className="amber-text" />
            </div>
            {p.suggestions?.filter(
              s => s.status === "suggested" || s.status === "pending"
            ).length ? (
              p.suggestions
                .filter(s => s.status === "suggested" || s.status === "pending")
                .map(s => (
                  <div className="suggestion-row" key={s.id}>
                    <div>
                      <h3>
                        {s.field}: <span className="green-text">{s.value}</span>
                      </h3>
                      <p>
                        {s.source} evidence · {Math.round(s.confidence * 100)}%
                        confidence
                      </p>
                      <blockquote>{s.evidence}</blockquote>
                    </div>
                    {editable ? (
                      <>
                        <Button
                          variant="secondary"
                          aria-label={"Reject " + s.field + " suggestion"}
                          onClick={() =>
                            mutation("/suggestions/" + s.id, {
                              action: "reject",
                            })
                          }
                        >
                          <X size={14} />
                        </Button>
                        <Button
                          disabled={busy}
                          onClick={() =>
                            mutation("/suggestions/" + s.id, {
                              action: "accept",
                            })
                          }
                        >
                          <Check size={14} />
                          Accept
                        </Button>
                      </>
                    ) : (
                      <Status tone="info">Review permission required</Status>
                    )}
                  </div>
                ))
            ) : (
              <Empty
                title="No suggestions waiting."
                description="Run extraction to look for facts already present in this product’s description."
              />
            )}
          </section>
          <section className="panel">
            <div className="section-heading">
              <h2>What makes this product ready?</h2>
              <ShieldCheck size={18} />
            </div>
            <div className="check-list">
              {p.checks?.map(c => (
                <div
                  key={c.key}
                  className={c.status === "pass" ? "" : "failed"}
                >
                  {c.status === "pass" ? (
                    <Check size={16} />
                  ) : (
                    <AlertTriangle size={16} />
                  )}
                  <span>{c.label ?? c.key}</span>
                  <Status
                    tone={
                      c.status === "pass"
                        ? "ready"
                        : c.status === "blocking"
                          ? "error"
                          : "todo"
                    }
                  >
                    {c.status}
                  </Status>
                </div>
              ))}
            </div>
          </section>
          {p.category === "packaged-food" && (
            <Link className="btn secondary" to="/app/declarations">
              <ShieldCheck size={16} />
              Review India declarations <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
      {edit && (
        <Modal title="Edit an accepted fact" onClose={() => setEdit(false)}>
          <div className="field">
            <label htmlFor="fact-field">Field</label>
            <select
              id="fact-field"
              value={field}
              onChange={e => {
                setField(e.target.value);
                setValue(String(p[e.target.value as keyof Product] ?? ""));
              }}
            >
              {[
                "title",
                "material",
                "color",
                "size",
                "description",
                ...(user.role === "owner" ? ["price"] : []),
              ].map(f => (
                <option value={f} key={f}>
                  {f === "color" ? "Colour" : f[0].toUpperCase() + f.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="fact-value">Accepted value</label>
            <textarea
              id="fact-value"
              value={value}
              onChange={e => setValue(e.target.value)}
            />
          </div>
          <div className="info-note">
            <ShieldCheck size={16} />
            Only enter facts you can verify. Legal declarations are reviewed
            separately.
          </div>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setEdit(false)}>
              Cancel
            </Button>
            <Button
              disabled={busy || !value}
              onClick={async () => {
                await mutation("/products/" + id, { field, value }, "PATCH");
                setEdit(false);
              }}
            >
              Save fact <Check size={16} />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

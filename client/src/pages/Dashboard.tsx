/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { Link } from "react-router-dom";
import {
  Plus,
  ArrowUpRight,
  ArrowRight,
  Package,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Check,
  Clock,
  Upload,
  CircleHelp,
  ChevronDown,
  FileCode2,
  Tag,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useApi, User, Store } from "@/lib/api";
import {
  PageHeader,
  Loading,
  ErrorState,
  Status,
  Button,
} from "@/components/SajjaUI";
export function StoreCard({ store: s }: { store: Store }) {
  return (
    <Link className="store-card" to={"/app/stores/" + s.id}>
      <div className="store-card-top">
        <div className="store-identity">
          <span
            className={
              "store-logo " + (s.platform === "woocommerce" ? "spice" : "")
            }
          >
            {s.name[0]}
          </span>
          <div>
            <h3>{s.name}</h3>
            <p>
              {s.platform === "shopify" ? "Shopify" : "WooCommerce"}{" "}
              <span>·</span> {s.location}
            </p>
          </div>
        </div>
        <Status tone="info">CSV connected</Status>
      </div>
      <div className="store-card-score">
        <div>
          <strong>{s.score}</strong>
          <span>/ 100 readiness</span>
        </div>
        <Status tone={s.score >= 85 ? "ready" : "todo"}>
          {s.score >= 85 ? "Agent-ready" : "Getting ready"}
        </Status>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: s.score + "%",
            background: s.score >= 85 ? "var(--ready)" : "var(--primary)",
          }}
        />
      </div>
      <div className="store-card-meta">
        <span>
          <Package size={13} />
          {s.productCount} products
        </span>
        <span>
          <Check size={13} />
          {s.readyCount} agent-ready
        </span>
        <ArrowUpRight size={16} />
      </div>
    </Link>
  );
}
export default function Dashboard({
  storeId,
  user,
}: {
  storeId: string;
  user: User;
}) {
  const query = useApi<any>("/dashboard?storeId=" + storeId);
  if (query.isPending) return <Loading />;
  if (query.isError)
    return <ErrorState error={query.error} retry={() => query.refetch()} />;
  const d = query.data;
  const s = d.stats;
  const kpis = [
    {
      label: "Catalog readiness",
      value: s.score,
      suffix: "/ 100",
      icon: Tag,
      note: "Weighted across your products",
      tone: "primary",
    },
    {
      label: "Agent-ready products",
      value: s.ready,
      suffix: "",
      icon: ShieldCheck,
      note: "Score ≥ 85, no blocking issues",
      tone: "ready",
    },
    {
      label: "Blocking issues",
      value: s.blocking,
      suffix: "",
      icon: AlertTriangle,
      note: "Products not included in feeds",
      tone: "error",
    },
    {
      label: "Suggestions to review",
      value: s.suggestions,
      suffix: "",
      icon: Sparkles,
      note: "Evidence-backed facts waiting",
      tone: "todo",
    },
  ];
  return (
    <>
      <div className="dashboard-greeting">
        <span /> YOUR WORKSPACE, A LITTLE MORE READY
      </div>
      <PageHeader
        title={"Good morning, " + (user.name?.split(" ")[0] ?? "there") + "."}
        description="Here’s where your catalogs stand. Let’s make a little progress."
      >
        <Link to="/app/reports" className="btn secondary">
          <FileCode2 size={15} />
          View report
        </Link>
        <Link to="/app/onboarding" className="btn primary">
          <Plus size={16} />
          Import catalog
        </Link>
      </PageHeader>
      <div className="kpi-grid">
        {kpis.map(k => (
          <Link
            to={
              k.tone === "error"
                ? "/app/issues"
                : k.tone === "todo"
                  ? "/app/catalog?status=suggestions"
                  : "/app/catalog"
            }
            className="kpi"
            key={k.label}
          >
            <div className="kpi-label">
              {k.label}
              <k.icon size={16} />
            </div>
            <div
              className="kpi-number"
              style={{
                color:
                  k.tone === "ready"
                    ? "var(--ready)"
                    : k.tone === "error"
                      ? "var(--error)"
                      : k.tone === "todo"
                        ? "var(--todo)"
                        : "var(--ink)",
              }}
            >
              {Number(k.value).toLocaleString()}
              <small>{k.suffix}</small>
            </div>
            <div className="kpi-note">
              {k.tone === "primary" ? <TrendingUp size={13} /> : null}
              {k.note}
            </div>
          </Link>
        ))}
      </div>
      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>Your recorded readiness.</h3>
              <p className="panel-subtitle">Your last catalog score runs</p>
            </div>
            <span className="status info">All stores</span>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot" />
              Catalog readiness
            </span>
            <span>
              <i className="legend-dot ready" />
              Agent-ready share
            </span>
          </div>
          <div
            className="chart-box"
            role="img"
            aria-label={
              "Catalog readiness trend, current score " +
              s.score +
              " out of 100"
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={d.trend ?? []}
                margin={{ top: 24, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--line)"
                  strokeDasharray="3 4"
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--ink-2)", fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--ink-2)", fontSize: 10 }}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="Readiness"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  activeDot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="ready"
                  name="Agent-ready share"
                  stroke="var(--ready)"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footer">
            <TrendingUp size={15} className="green-text" />
            <strong className="green-text">
              {s.improvement > 0 ? "+" + s.improvement : s.improvement} points
            </strong>{" "}
            across your recorded score runs.
          </div>
        </section>
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>A good place to start</h2>
              <p className="panel-subtitle">
                The gaps keeping your products back
              </p>
            </div>
            <Link to="/app/issues" className="text-link">
              All issues <ArrowUpRight size={14} />
            </Link>
          </div>
          {d.issues?.slice(0, 4).map((issue: any) => (
            <div className="issue-row" key={issue.key}>
              <span
                className={
                  "issue-icon " + (issue.severity === "blocking" ? "" : "todo")
                }
              >
                <AlertTriangle size={16} />
              </span>
              <div>
                <h3>{issue.title}</h3>
                <p>
                  {issue.severity === "blocking"
                    ? "Blocking discovery"
                    : "Needs attention"}
                </p>
              </div>
              <span className="issue-count">{issue.count}</span>
              <Link to="/app/issues" aria-label={"Review " + issue.title}>
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </section>
      </div>
      <div className="section-title">
        <div>
          <h2>Your stores</h2>
          <p className="panel-subtitle">Different shelves. One clear view.</p>
        </div>
        <Link to="/app/stores" className="text-link">
          Manage stores <ArrowUpRight size={14} />
        </Link>
      </div>
      <div className="store-grid">
        {d.stores?.map((store: Store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>
      <div className="dashboard-columns" style={{ marginTop: "var(--s24)" }}>
        <section className="panel">
          <div className="section-heading">
            <h2>A little progress, logged.</h2>
            <Link to="/app/activity" className="text-link">
              View activity <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="activity-list">
            {d.activity?.slice(0, 3).map((a: any) => (
              <div className="activity-row" key={a.id}>
                <span>
                  <Check size={13} />
                </span>
                <div>
                  <p>{a.text}</p>
                  <small>
                    {new Date(a.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </small>
                </div>
                <Clock size={13} className="muted" />
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="section-heading">
            <h2>Honest data. Better foundations.</h2>
            <ShieldCheck size={18} className="green-text" />
          </div>
          <p className="small">
            No invented origins, materials or reviews. Every accepted fact has a
            source. Legal details stay in human hands.
          </p>
          <Link
            to="/app/about"
            className="text-link"
            style={{ marginTop: "var(--s20)" }}
          >
            How Sajja keeps it honest <ArrowRight size={15} />
          </Link>
        </section>
      </div>
      <section className="next-step">
        <Sparkles size={22} />
        <div>
          <h3>Your next good move: review the suggestions.</h3>
          <p>
            There are {s.suggestions} evidence-backed facts waiting for a second
            pair of eyes.
          </p>
        </div>
        <Link to="/app/catalog?status=suggestions" className="btn primary">
          Review suggestions <ArrowRight size={16} />
        </Link>
      </section>
    </>
  );
}

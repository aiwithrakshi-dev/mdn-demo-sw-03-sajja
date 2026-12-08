/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Store as StoreIcon,
  Package,
  Table2,
  FileCode2,
  Bot,
  Settings,
  CircleHelp,
  Search,
  Bell,
  ChevronDown,
  X,
  Sun,
  Moon,
  Activity,
  ShieldCheck,
  ArrowRight,
  LogOut,
  Plus,
  Tag,
  MoreHorizontal,
} from "lucide-react";
import { Brand, Credit, Button, Modal } from "./SajjaUI";
import { useApi, api, User, Store } from "@/lib/api";
import { CREDIT } from "@shared/credits";
const links = [
  { to: "/app", name: "Dashboard", icon: LayoutDashboard },
  { to: "/app/stores", name: "Stores", icon: StoreIcon },
  { to: "/app/catalog", name: "Catalog", icon: Package },
  { to: "/app/grid", name: "Bulk-edit grid", icon: Table2 },
  { to: "/app/feeds", name: "Feeds", icon: FileCode2 },
  { to: "/app/agent-tests", name: "Agent tests", icon: Bot },
];
export default function AppShell({
  user,
  storeId,
  setStoreId,
  children,
}: {
  user: User;
  storeId: string;
  setStoreId: (id: string) => void;
  children: React.ReactNode;
}) {
  const stores = useApi<{ stores: Store[] }>("/stores");
  const [banner, setBanner] = useState(true);
  const [command, setCommand] = useState(false);
  const [search, setSearch] = useState("");
  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState(false);
  const nav = useNavigate();
  const [dark, setDark] = useState(
    document.documentElement.classList.contains("dark")
  );
  function theme() {
    setDark(!dark);
    document.documentElement.classList.toggle("dark", !dark);
    localStorage.setItem("sajja-theme", !dark ? "dark" : "light");
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommand(c => !c);
      }
      if (e.key === "Escape") {
        setCommand(false);
        setMenu(false);
        setNotice(false);
      }
    };
    const t = () => theme();
    window.addEventListener("keydown", key);
    window.addEventListener("sajja-theme", t);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("sajja-theme", t);
    };
  }, [dark]);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="workspace-label">
          <span className="workspace-avatar">NC</span>
          <div>
            <strong>{user.orgName ?? "Your workspace"}</strong>
            <small>{user.role} workspace</small>
          </div>
          <ChevronDown size={13} />
        </div>
        <div className="sidebar-section">WORKSPACE</div>
        <nav>
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.to === "/app"}>
              <l.icon size={18} />
              {l.name}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-section" style={{ marginTop: "var(--s24)" }}>
          MANAGE
        </div>
        <nav>
          <NavLink to="/app/activity">
            <Activity size={18} />
            Activity
          </NavLink>
          <NavLink to="/app/settings">
            <Settings size={18} />
            Settings
          </NavLink>
          {user.role === "platform_admin" && (
            <NavLink to="/admin">
              <ShieldCheck size={18} />
              Platform admin
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <a
            className="sidebar-help"
            href={CREDIT.contact.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            <CircleHelp size={17} /> Help & support <ArrowRight size={13} />
          </a>
          <Credit compact />
        </div>
      </aside>
      <div className="app-main">
        <header className="app-topbar">
          <div className="store-select">
            <StoreIcon size={16} />
            <select
              aria-label="Switch store"
              value={storeId}
              onChange={e => setStoreId(e.target.value)}
            >
              <option value="all">All stores</option>
              {stores.data?.stores.map(s => (
                <option value={s.id} key={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="topbar-right">
            <button className="command-button" onClick={() => setCommand(true)}>
              <Search size={14} />
              <span>Search anything…</span>
              <kbd>⌘ K</kbd>
            </button>
            <span className="sku-meter">
              <span className="status-dot" />
              {stores.data?.stores
                .reduce((n, s) => n + s.productCount, 0)
                .toLocaleString()}{" "}
              SKUs <span>· Demo plan, no billing</span>
            </span>
            <Button
              className="theme-button"
              variant="ghost"
              onClick={theme}
              aria-label={
                dark ? "Switch to light theme" : "Switch to dark theme"
              }
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <Button
              variant="ghost"
              onClick={() => setNotice(true)}
              aria-label="View notifications"
            >
              <Bell size={18} />
            </Button>
            <button
              className="avatar"
              onClick={() => setMenu(true)}
              aria-label="Open account menu"
            >
              {user.name
                ?.split(" ")
                .map(n => n[0])
                .join("")
                .slice(0, 2) ?? "NC"}
            </button>
          </div>
        </header>
        {banner && (
          <div className="demo-banner">
            <span>
              <strong>Demo workspace</strong> · Fictional catalogs. Real
              workflows. Store adapters and shopping agents are simulated.
            </span>
            <Button
              variant="ghost"
              onClick={() => setBanner(false)}
              aria-label="Dismiss demo banner"
            >
              <X size={13} />
            </Button>
          </div>
        )}
        <main className="workspace-content">{children}<footer className="mobile-workspace-credit"><Credit /></footer></main>
        <nav className="app-bottom-nav">
          {links
            .filter(l =>
              ["Dashboard", "Stores", "Catalog", "Agent tests"].includes(l.name)
            )
            .map(l => (
              <NavLink key={l.to} to={l.to} end={l.to === "/app"}>
                <l.icon size={19} />
                {l.name}
              </NavLink>
            ))}
          <button onClick={()=>setMenu(true)}><MoreHorizontal size={20}/>More</button>
        </nav>
      </div>
      {command && (
        <Modal title="Find your next step" onClose={() => setCommand(false)}>
          <div className="search-input">
            <Search size={17} />
            <input
              autoFocus
              placeholder="Search pages and tools…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="command-results">
            {[
              ...links,
              {
                to: "/app/declarations",
                name: "India declarations",
                icon: ShieldCheck,
              },
              { to: "/app/onboarding", name: "Import catalog", icon: Plus },
              {
                to: "/app/reports",
                name: "Readiness reports",
                icon: FileCode2,
              },
            ]
              .filter(l => l.name.toLowerCase().includes(search.toLowerCase()))
              .map(l => (
                <Link key={l.to} to={l.to} onClick={() => setCommand(false)}>
                  <span>{l.name}</span>
                  <ArrowRight size={16} />
                </Link>
              ))}
          </div>
        </Modal>
      )}
      {menu && (
        <Modal title="Your workspace" onClose={() => setMenu(false)}>
          <div className="stack">
            <div>
              <h3>{user.name}</h3>
              <p className="small">
                {user.email} · {user.role}
              </p>
            </div>
            <Link
              className="btn secondary"
              to="/app/settings"
              onClick={() => setMenu(false)}
            >
              Account settings <Settings size={16} />
            </Link>
            <Link
              className="btn secondary"
              to="/app/about"
              onClick={() => setMenu(false)}
            >
              About Sajja <Tag size={16} />
            </Link>
            <Credit />
            <Button
              variant="danger"
              onClick={async () => {
                await api("/auth/logout", {});
                window.location.href = "/login";
              }}
            >
              <LogOut size={16} />
              Sign out
            </Button>
          </div>
        </Modal>
      )}
      {notice && (
        <Modal title="Workspace notifications" onClose={() => setNotice(false)}>
          <p className="small">
            Review catalog issues, accepted fixes and feed runs in your
            workspace activity.
          </p>
          <div className="modal-actions">
            <Link
              className="btn primary"
              to="/app/activity"
              onClick={() => setNotice(false)}
            >
              View activity <ArrowRight size={16} />
            </Link>
          </div>
        </Modal>
      )}
    </div>
  );
}

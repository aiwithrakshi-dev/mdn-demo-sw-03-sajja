/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { lazy, Suspense, useState, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { Toaster } from "sonner";
import { useApi, User } from "./lib/api";
import { Loading } from "./components/SajjaUI";
import ErrorBoundary from "./components/ErrorBoundary";
import Landing, { PublicPage } from "./pages/Landing";
import Auth from "./pages/Auth";
import AppShell from "./components/AppShell";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Catalog = lazy(() => import("./pages/Catalog"));
const Tools = lazy(() => import("./pages/Tools"));
function Workspace() {
  const auth = useApi<{ user: User }>("/auth/me");
  const [storeId, setStoreId] = useState("all");
  const location = useLocation();
  const path = location.pathname;
  let view = path.split("/")[2] ?? "dashboard";
  if (view === "stores" && path.split("/")[3]) view = "catalog";
  if (path.startsWith("/admin")) view = "admin";
  const id = path.split("/")[3];
  useEffect(() => {
    const requestedStore = new URLSearchParams(location.search).get("storeId");
    if (requestedStore) setStoreId(requestedStore);
    else if (path.startsWith("/app/stores/") && id) setStoreId(id);
  }, [path, id, location.search]);
  if (auth.isPending) return <Loading />;
  if (!auth.data?.user) return <Navigate to="/login" replace />;
  const user = auth.data.user;
  return (
    <AppShell user={user} storeId={storeId} setStoreId={setStoreId}>
      <Suspense fallback={<Loading />}>
        {view === "dashboard" ? (
          <Dashboard storeId={storeId} user={user} />
        ) : ["catalog", "grid", "stores", "products", "issues"].includes(
            view
          ) ? (
          <Catalog
            view={view}
            storeId={storeId}
            user={user}
            productId={view === "products" ? id : undefined}
          />
        ) : (
          <Tools view={view} storeId={storeId} user={user} />
        )}
      </Suspense>
    </AppShell>
  );
}
export default function App() {
  useEffect(() => {
    if (localStorage.getItem("sajja-theme") === "dark")
      document.documentElement.classList.add("dark");
  }, []);
  return (
    <ErrorBoundary>
      <Toaster position="bottom-right" richColors />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/signup" element={<Auth type="signup" />} />
        <Route path="/forgot-password" element={<Auth type="forgot" />} />
        <Route path="/reset-password/:token" element={<Auth type="reset" />} />
        <Route path="/app/*" element={<Workspace />} />
        <Route path="/admin/*" element={<Workspace />} />
        <Route path="/guides" element={<PublicPage type="guides" />} />
        <Route path="/privacy" element={<PublicPage type="privacy" />} />
        <Route path="/terms" element={<PublicPage type="terms" />} />
        <Route path="*" element={<PublicPage type="404" />} />
      </Routes>
    </ErrorBoundary>
  );
}

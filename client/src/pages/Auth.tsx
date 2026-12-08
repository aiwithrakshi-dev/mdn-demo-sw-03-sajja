/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { useState } from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
  useParams,
} from "react-router-dom";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Brand, Button, Credit } from "@/components/SajjaUI";
import { api } from "@/lib/api";
const accounts = [
  { label: "Agency owner", email: "owner@nandi.demo", key: "owner" },
  { label: "Catalog editor", email: "editor@nandi.demo", key: "editor" },
  {
    label: "Compliance reviewer",
    email: "compliance@nandi.demo",
    key: "compliance",
  },
  { label: "Viewer", email: "viewer@nandi.demo", key: "viewer" },
  { label: "Store owner", email: "owner@hampi.demo", key: "store" },
  { label: "Platform admin", email: "admin@sajja.demo", key: "admin" },
];
export default function Auth({ type = "login" }: { type?: string }) {
  const [params] = useSearchParams();
  const preset = accounts.find(a => a.key === params.get("demo"));
  const [email, setEmail] = useState(preset?.email ?? "");
  const [password, setPassword] = useState(preset ? "Demo@12345" : "");
  const [name, setName] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetLink, setResetLink] = useState("");
  const nav = useNavigate();
  const qc = useQueryClient();
  const { token } = useParams();
  const login = type === "login",
    forgot = type === "forgot",
    reset = type === "reset";
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (login) {
        await api("/auth/login", { email, password });
        await qc.invalidateQueries();
        nav("/app");
      } else if (forgot) {
        const d = await api("/auth/forgot-password", { email });
        setMessage(
          "If an account matches this email, a reset link has been prepared."
        );
        setResetLink(d.link ?? d.resetLink ?? d.demoLink ?? "");
      } else if (reset) {
        await api("/auth/reset-password", { token, password });
        setMessage("Your password has been reset. You can sign in now.");
      } else {
        await api("/auth/signup", {
          name,
          email,
          password,
          orgName: name + " workspace",
        });
        await qc.invalidateQueries();
        nav("/app");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <aside className="auth-art">
        <Brand />
        <div className="auth-art-copy">
          <h2>
            A place for every product.
            <br />
            <em>A chance to be picked.</em>
          </h2>
          <p>
            Clear facts, thoughtful fixes, and one quieter catalog workspace.
          </p>
          <img
            src="/manus-storage/public/async-images/YcUVK83KOeW8f0u9hEe4g4/image-1.webp"
            width="720"
            height="540"
            alt="Products arranged on Sajja’s ready shelf"
          />
        </div>
        <Credit />
      </aside>
      <main className="auth-form-side">
        <div className="auth-form">
          <div className="auth-mobile-brand">
            <Brand />
          </div>
          <h1>
            {login
              ? "Good to have you back."
              : forgot
                ? "Let’s get you back in."
                : reset
                  ? "A fresh start."
                  : "Make room for better data."}
          </h1>
          <p>
            {login
              ? "Sign in to get your catalog a little more ready."
              : forgot
                ? "Enter your account email to prepare a reset link."
                : reset
                  ? "Choose a password with at least 10 characters, a letter and a number."
                  : "Create your catalog workspace. No billing or payment details."}
          </p>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          {message ? (
            <div className="stack">
              <p role="status">{message}</p>
              {resetLink && (
                <div className="info-note">
                  <div>
                    <p>Demo mode: this link would be emailed.</p>
                    <Link
                      to={
                        resetLink.startsWith("http")
                          ? new URL(resetLink).pathname
                          : resetLink
                      }
                      className="text-link"
                    >
                      Open password reset <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              )}
              <Link to="/login" className="btn primary">
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              {!login && !forgot && !reset && (
                <div className="field">
                  <label htmlFor="name">Your name</label>
                  <input
                    id="name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
              )}
              {!reset && (
                <div className="field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@yourstore.com"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              )}
              {!forgot && (
                <div className="field">
                  <label htmlFor="password">Password</label>
                  <div className="password-field">
                    <input
                      id="password"
                      type={show ? "text" : "password"}
                      autoComplete={login ? "current-password" : "new-password"}
                      placeholder="Enter your password"
                      required
                      minLength={login ? 1 : 10}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      aria-label={show ? "Hide password" : "Show password"}
                    >
                      {show ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
              )}
              {login && (
                <div className="auth-options">
                  <span>Secure workspace sign-in</span>
                  <Link to="/forgot-password">Forgot password?</Link>
                </div>
              )}
              <Button disabled={busy} type="submit">
                {busy ? <Loader2 className="spin" size={16} /> : null}
                {login
                  ? "Sign in to your workspace"
                  : forgot
                    ? "Prepare reset link"
                    : reset
                      ? "Reset password"
                      : "Create workspace"}
                {!busy && <ArrowRight size={16} />}
              </Button>
            </form>
          )}
          {login && (
            <>
              <div className="demo-accounts">
                <p>
                  Or, try a demo account{" "}
                  <span className="muted">· No sign-up needed</span>
                </p>
                <div className="demo-chips">
                  {accounts.map(a => (
                    <button
                      className={email === a.email ? "selected" : ""}
                      key={a.key}
                      onClick={() => {
                        setEmail(a.email);
                        setPassword("Demo@12345");
                        setError("");
                      }}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
                <p style={{ marginTop: "var(--s12)" }}>
                  Demo password: <span className="mono">Demo@12345</span>
                </p>
              </div>
              <div className="auth-bottom">
                New to Sajja? <Link to="/signup">Create a workspace</Link>
              </div>
            </>
          )}
          {!login && (
            <div className="auth-bottom">
              Already have a workspace? <Link to="/login">Sign in</Link>
            </div>
          )}
          <div className="auth-mobile-credit">
            <Credit />
          </div>
        </div>
      </main>
    </div>
  );
}

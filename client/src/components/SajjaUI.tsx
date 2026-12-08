/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Tag,
  ArrowUpRight,
  Check,
  AlertTriangle,
  CircleHelp,
  Loader2,
  MessageCircle,
  X,
} from "lucide-react";
import { CREDIT, APP_NAME } from "@shared/credits";
import type { ReactNode, ButtonHTMLAttributes } from "react";
export function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link className={"brand " + (small ? "small" : "")} to="/">
      <span className="brand-mark">
        <Tag size={23} />
      </span>
      <span>
        {APP_NAME}
        <span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
export function Button({
  children,
  variant = "primary",
  className = "",
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string }) {
  return (
    <button className={"btn " + variant + " " + className} {...p}>
      {children}
    </button>
  );
}
export function Credit({ compact = false }: { compact?: boolean }) {
  return (
    <div className={"credit " + (compact ? "compact" : "")}>
      <span>
        Design &amp; developed by{" "}
        <a href={CREDIT.url} target="_blank" rel="noopener noreferrer">
          mydesignnexus
        </a>{" "}
        —{" "}
        <a href={CREDIT.url} target="_blank" rel="noopener noreferrer">
          https://www.mydesignnexus.in/
        </a>
      </span>
      <a href={CREDIT.contact.link} target="_blank" rel="noopener noreferrer">
        WhatsApp Contact: {CREDIT.contact.whatsapp}
      </a>
    </div>
  );
}
export function WhatsApp({ floating = false }: { floating?: boolean }) {
  return (
    <a
      href={CREDIT.contact.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with mydesignnexus on WhatsApp"
      className={floating ? "whatsapp-float" : "btn secondary"}
    >
      <MessageCircle size={20} />
      {!floating && "Chat on WhatsApp"}
    </a>
  );
}
export function Status({
  children,
  tone = "ready",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span className={"status " + tone}>
      {tone === "ready" ? (
        <Check size={12} />
      ) : tone === "error" ? (
        <AlertTriangle size={12} />
      ) : (
        <span className="status-dot" />
      )}
      {children}
    </span>
  );
}
export function ScoreTag({
  score,
  large = false,
}: {
  score: number;
  large?: boolean;
}) {
  return (
    <span
      className={
        "score-tag " +
        (score >= 85 ? "ready" : score >= 60 ? "todo" : "error") +
        (large ? " large" : "")
      }
    >
      <span className="tag-hole" />
      {Math.round(score)}
      <small>/ 100</small>
    </span>
  );
}
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="header-actions">{children}</div>
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading-state" role="status">
      <Loader2 className="spin" /> Loading your workspace…
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  );
}
export function Empty({
  title = "No products match these filters",
  description = "Try a broader search or clear your filters.",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <Tag size={32} />
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function ErrorState({
  error,
  retry,
}: {
  error: Error | null;
  retry: () => void;
}) {
  return (
    <div className="empty-state">
      <AlertTriangle />
      <h3>We couldn’t load this view</h3>
      <p>{error?.message}</p>
      <Button variant="secondary" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          className="modal accessible-modal"
          aria-describedby={undefined}
        >
          <div className="modal-header">
            <Dialog.Title asChild>
              <h2>{title}</h2>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" aria-label="Close dialog">
                <X size={20} />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Info({ children }: { children: ReactNode }) {
  return (
    <div className="info-note">
      <CircleHelp size={16} />
      <span>{children}</span>
    </div>
  );
}

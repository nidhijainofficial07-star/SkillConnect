import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, CircleAlert, CircleDashed, CircleX, Clock, FileSearch, FlaskConical, Inbox, Loader2, ShieldCheck, Star, UserCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import type { BookingStatus, ProviderVerification, VerificationStatus } from "@/lib/types";

// ---------- Logo ----------
export function Logo({ className, tone = "default" }: { className?: string; tone?: "default" | "light" }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2 font-display font-semibold", className)} aria-label="SkillConnect home">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-brand text-on-brand shadow-glow">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <circle cx="7" cy="8" r="3" />
          <circle cx="17" cy="16" r="3" />
          <path d="M9.5 10 14.5 14" />
        </svg>
      </span>
      <span className={cn("text-lg tracking-tight", tone === "light" ? "text-on-brand" : "text-foreground")}>
        Skill<span className={tone === "light" ? "text-brand-lavender" : "text-primary"}>Connect</span>
      </span>
    </Link>
  );
}

// ---------- Avatar ----------
export function UserAvatar({ name, src, size = "md", className, online }: { name: string; src?: string | undefined; size?: "sm" | "md" | "lg" | "xl"; className?: string; online?: boolean | undefined }) {
  const sizes = { sm: "size-8 text-xs", md: "size-11 text-sm", lg: "size-16 text-lg", xl: "size-24 text-2xl" };
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {src ? (
        <img src={src} alt={name} className={cn("rounded-full object-cover ring-2 ring-card", sizes[size])} loading="lazy" />
      ) : (
        <span className={cn("grid place-items-center rounded-full bg-secondary font-display font-semibold text-secondary-foreground ring-2 ring-card", sizes[size])}>
          {initials(name)}
        </span>
      )}
      {online !== undefined && (
        <span className={cn("absolute bottom-0 right-0 size-3 rounded-full ring-2 ring-card", online ? "bg-success" : "bg-muted-foreground/50")} aria-label={online ? "Online" : "Offline"} />
      )}
    </span>
  );
}

// ---------- Booking status ----------
const STATUS: Record<BookingStatus, { label: string; cls: string }> = {
  request_sent: { label: "Request Sent", cls: "bg-info-soft text-info" },
  pending: { label: "Pending", cls: "bg-warning-soft text-warning-foreground" },
  provider_responded: { label: "Provider Responded", cls: "bg-info-soft text-info" },
  quotation_received: { label: "Quotation Received", cls: "bg-secondary text-secondary-foreground" },
  accepted: { label: "Accepted", cls: "bg-secondary text-primary" },
  confirmed: { label: "Confirmed", cls: "bg-success-soft text-success" },
  in_progress: { label: "In Progress", cls: "bg-warning-soft text-warning-foreground" },
  completed: { label: "Completed", cls: "bg-success text-success-foreground" },
  cancelled: { label: "Cancelled", cls: "bg-muted text-muted-foreground" },
  rejected: { label: "Rejected", cls: "bg-destructive-soft text-destructive" },
};
export const BOOKING_STATUS_LABEL = Object.fromEntries(Object.entries(STATUS).map(([k, v]) => [k, v.label])) as Record<BookingStatus, string>;

export function BookingStatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  const s = STATUS[status];
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", s.cls, className)}>{s.label}</span>;
}

/** Generic pill for other statuses (payment, payout, report...). */
export function Pill({ tone = "neutral", children, className }: { tone?: "neutral" | "success" | "warning" | "danger" | "info" | "brand"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-muted text-muted-foreground",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning-foreground",
    danger: "bg-destructive-soft text-destructive",
    info: "bg-info-soft text-info",
    brand: "bg-secondary text-secondary-foreground",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}>{children}</span>;
}

// ---------- Verification ----------
const V_LABEL: Record<VerificationStatus, string> = {
  not_submitted: "Not submitted",
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  needs_info: "More info required",
};
export function verificationLabel(s: VerificationStatus) {
  return V_LABEL[s];
}
export function VerificationStatusPill({ status }: { status: VerificationStatus }) {
  const tone = status === "approved" ? "success" : status === "pending" ? "warning" : status === "rejected" ? "danger" : status === "needs_info" ? "info" : "neutral";
  const Icon = status === "approved" ? BadgeCheck : status === "pending" ? Clock : status === "rejected" ? CircleX : status === "needs_info" ? CircleAlert : CircleDashed;
  return (
    <Pill tone={tone}>
      <Icon className="size-3.5" aria-hidden /> {V_LABEL[status]}
    </Pill>
  );
}

export function isFullyVerified(v: ProviderVerification) {
  return v.identity === "approved" && v.documents === "approved" && v.skill === "approved";
}

/** Three separate indicators. Only approved checks are highlighted — never implies blanket verification. */
export function VerificationBadges({ verification, compact = false }: { verification: ProviderVerification; compact?: boolean }) {
  const items = [
    { key: "identity", label: "Identity Checked", icon: UserCheck, status: verification.identity },
    { key: "documents", label: "Documents Reviewed", icon: FileSearch, status: verification.documents },
    { key: "skill", label: "Skill Assessed", icon: ShieldCheck, status: verification.skill },
  ] as const;
  if (compact) {
    const approved = items.filter((i) => i.status === "approved");
    if (approved.length === 0) return <span className="text-xs text-muted-foreground">Verification pending</span>;
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        {approved.map((i) => (
          <span key={i.key} title={i.label} className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
            <i.icon className="size-3" aria-hidden /> {i.label.split(" ")[0]}
          </span>
        ))}
      </span>
    );
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((i) => (
        <li
          key={i.key}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
            i.status === "approved" ? "border-success/30 bg-success-soft text-success" : "border-border bg-muted text-muted-foreground",
          )}
        >
          <i.icon className="size-3.5" aria-hidden />
          {i.label}
          {i.status !== "approved" && <span className="opacity-80">· {V_LABEL[i.status]}</span>}
        </li>
      ))}
    </ul>
  );
}

// ---------- Ratings ----------
export function RatingStars({ value, size = "sm", className }: { value: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const s = { sm: "size-3.5", md: "size-4", lg: "size-5" }[size];
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(s, i <= Math.round(value) ? "fill-warning text-warning" : "fill-muted text-muted-foreground/30")} aria-hidden />
      ))}
    </span>
  );
}

export function RatingSummary({ average, count, className }: { average: number; count: number; className?: string }) {
  if (count === 0) return <span className={cn("text-xs text-muted-foreground", className)}>No reviews yet</span>;
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <Star className="size-4 fill-warning text-warning" aria-hidden />
      <span className="font-semibold text-foreground">{average.toFixed(1)}</span>
      <span className="text-muted-foreground">({count} review{count === 1 ? "" : "s"})</span>
    </span>
  );
}

export function StarInput({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-foreground">{label}</span>
      <div className="flex gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} star${i > 1 ? "s" : ""}`} onClick={() => onChange(i)} className="rounded p-0.5 transition-transform hover:scale-110">
            <Star className={cn("size-6", i <= value ? "fill-warning text-warning" : "text-muted-foreground/40")} />
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- States ----------
export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: { icon?: React.ComponentType<{ className?: string }>; title: string; description?: string | undefined; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center", className)}>
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
        <Icon className="size-6" />
      </span>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading…", className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground", className)} role="status">
      <Loader2 className="size-5 animate-spin text-primary" /> {label}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="surface animate-pulse p-5">
      <div className="flex gap-3">
        <div className="size-14 rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/2 rounded bg-muted" />
          <div className="h-3 w-1/3 rounded bg-muted" />
        </div>
      </div>
      <div className="mt-4 h-3 w-full rounded bg-muted" />
      <div className="mt-2 h-3 w-4/5 rounded bg-muted" />
    </div>
  );
}

// ---------- Layout bits ----------
export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string | undefined; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold text-foreground sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, hint, tone = "brand" }: { label: string; value: ReactNode; icon: React.ComponentType<{ className?: string }>; hint?: ReactNode; tone?: "brand" | "success" | "warning" | "info" }) {
  const tones = { brand: "bg-secondary text-primary", success: "bg-success-soft text-success", warning: "bg-warning-soft text-warning-foreground", info: "bg-info-soft text-info" };
  return (
    <div className="surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("grid size-9 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-4.5" />
        </span>
      </div>
      <p className="mt-2 font-display text-2xl font-semibold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SectionCard({ title, action, children, className, description }: { title?: string | undefined; action?: ReactNode; children: ReactNode; className?: string; description?: string | undefined }) {
  return (
    <section className={cn("surface p-5 sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-base font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Marks illustrative content so demo data is never mistaken for real activity. */
export function SampleDataNote({ children = "Sample data for demonstration", className }: { children?: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-medium text-warning-foreground", className)}>
      <FlaskConical className="size-3" aria-hidden /> {children}
    </span>
  );
}

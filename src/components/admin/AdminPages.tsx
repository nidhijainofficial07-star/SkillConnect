import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Users, Wallet, CalendarCheck, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  PageHeader,
  SectionCard,
  StatCard,
  UserAvatar,
  VerificationBadges,
  BookingStatusBadge,
  Pill,
  SampleDataNote,
} from "@/components/common/bits";
import { useApp } from "@/context/app-store";
import { formatINR, formatDate } from "@/lib/format";
import { summarizeEarnings } from "@/lib/pricing";
import { FinanceChart, TransactionsTable } from "@/components/payment/Finance";

export function AdminDashboard() {
  const { state } = useApp();
  const e = summarizeEarnings(state.transactions);
  const pending = state.providers.filter((p) =>
    Object.values({
      a: p.verification.identity,
      b: p.verification.documents,
      c: p.verification.skill,
    }).some((v) => v === "pending"),
  );
  return (
    <div className="space-y-6">
      <PageHeader title="Platform overview" description="SkillConnect administration" />
      <SampleDataNote>All admin actions affect this browser's demo data only</SampleDataNote>
      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {[
          ["Total users", state.users.length, Users],
          ["Customers", state.users.filter((u) => u.roles.customer).length, Users],
          ["Providers", state.providers.length, Users],
          [
            "Active bookings",
            state.bookings.filter((b) => !["completed", "cancelled", "rejected"].includes(b.status))
              .length,
            CalendarCheck,
          ],
          [
            "Completed bookings",
            state.bookings.filter((b) => b.status === "completed").length,
            CalendarCheck,
          ],
          ["Transaction volume", formatINR(e.grossValue), Wallet],
          ["Platform commission", formatINR(e.commission), Wallet],
          ["Pending verification", pending.length, BadgeCheck],
        ].map(([label, value, Icon]) => (
          <StatCard
            key={String(label)}
            label={String(label)}
            value={String(value)}
            icon={Icon as typeof Users}
          />
        ))}
      </div>
      <SectionCard title="Monthly transaction volume">
        <FinanceChart transactions={state.transactions} />
      </SectionCard>
      <SectionCard title="Pending verification">
        <ul>
          {pending.map((p) => (
            <li key={p.id} className="flex justify-between border-b py-3">
              <span>{p.name}</span>
              <Button asChild variant="outline" size="sm">
                <Link to="/admin/verifications">Review</Link>
              </Button>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
export function AdminUsers() {
  const { state, setUserStatus } = useApp();
  const [q, setQ] = useState("");
  return (
    <div>
      <PageHeader title="Users" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search name or email"
        aria-label="Search users"
        className="mb-5 max-w-md"
      />
      <SectionCard>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b">
                {["Name", "Email", "Roles", "Joined", "Status", "Action"].map((k) => (
                  <th key={k} className="p-3">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.users
                .filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()))
                .map((u) => (
                  <tr key={u.id} className="border-b">
                    <td className="p-3">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">
                      {Object.entries(u.roles)
                        .filter(([, v]) => v)
                        .map(([k]) => k)
                        .join(", ")}
                    </td>
                    <td className="p-3">{formatDate(u.createdAt)}</td>
                    <td className="p-3">{u.status}</td>
                    <td className="p-3">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={u.roles.admin}
                        onClick={() => {
                          setUserStatus(u.id, u.status === "active" ? "suspended" : "active");
                          toast.success("Account status updated");
                        }}
                      >
                        {u.status === "active" ? "Suspend" : "Reactivate"}
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
export function AdminProviders({ verification = false }: { verification?: boolean }) {
  const { state, setProviderStatus, setVerificationStatus } = useApp();
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");
  const list = state.providers.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) &&
      (!verification ||
        [p.verification.identity, p.verification.documents, p.verification.skill].some(
          (s) => s === "pending" || s === "needs_info" || s === "rejected",
        )),
  );
  return (
    <div className="space-y-5">
      <PageHeader title={verification ? "Verification submissions" : "Provider management"} />
      <Input
        placeholder="Search professionals"
        aria-label="Search professionals"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="max-w-md"
      />
      {verification && (
        <Textarea
          placeholder="Reviewer note (used for requests/rejections)"
          aria-label="Reviewer note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      )}
      <div className="grid gap-4 xl:grid-cols-2">
        {list.map((p) => (
          <SectionCard key={p.id} title={p.name}>
            <div className="flex gap-3">
              <UserAvatar name={p.name} src={p.avatar} />
              <div>
                <p>{p.title}</p>
                <p className="text-sm text-muted-foreground">
                  {p.area}, {p.city} · {p.status}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <VerificationBadges verification={p.verification} />
            </div>
            {verification ? (
              <>
                <ul className="mt-3 text-sm text-muted-foreground">
                  {p.verification.docs.map((d) => (
                    <li key={d.id}>
                      {d.name} · {d.fileName} · {d.status}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 space-y-2">
                  {(["identity", "documents", "skill"] as const).map((k) => (
                    <div key={k} className="flex flex-wrap items-center gap-2">
                      <span className="w-20 text-sm capitalize">{k}</span>
                      <Button
                        size="sm"
                        variant="success"
                        disabled={p.verification[k] === "not_submitted"}
                        onClick={() => {
                          setVerificationStatus(p.id, k, "approved");
                          toast.success(`${k} approved`);
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={p.verification[k] === "not_submitted"}
                        onClick={() =>
                          setVerificationStatus(
                            p.id,
                            k,
                            "needs_info",
                            note || "Please submit clearer evidence.",
                          )
                        }
                      >
                        More info
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={p.verification[k] === "not_submitted"}
                        onClick={() =>
                          setVerificationStatus(
                            p.id,
                            k,
                            "rejected",
                            note || "Evidence could not be validated.",
                          )
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-4 flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to="/providers/$providerId" params={{ providerId: p.id }}>
                    View profile
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setProviderStatus(p.id, p.status === "active" ? "suspended" : "active")
                  }
                >
                  {p.status === "active" ? "Suspend" : "Reactivate"}
                </Button>
              </div>
            )}
          </SectionCard>
        ))}
      </div>
      {!list.length && <p className="text-muted-foreground">No submissions match this view.</p>}
    </div>
  );
}
export function AdminBookings() {
  const { state } = useApp();
  const [status, setStatus] = useState("all");
  return (
    <div className="space-y-5">
      <PageHeader title="All bookings" />
      <select
        aria-label="Booking status"
        className="rounded-lg border bg-background p-2"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        {["all", ...new Set(state.bookings.map((b) => b.status))].map((s) => (
          <option key={s} value={s}>
            {s.replaceAll("_", " ")}
          </option>
        ))}
      </select>
      <div className="grid gap-4 xl:grid-cols-2">
        {state.bookings
          .filter((b) => status === "all" || b.status === status)
          .map((b) => {
            const c = state.users.find((u) => u.id === b.customerId),
              p = state.providers.find((p) => p.id === b.providerId);
            return (
              <SectionCard
                key={b.id}
                title={b.title}
                action={<BookingStatusBadge status={b.status} />}
              >
                <p className="font-mono text-xs">{b.id}</p>
                <p className="mt-2 text-sm">
                  {c?.name} → {p?.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {b.address.area}, {b.address.city} · {formatDate(b.date)}
                </p>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-primary">Booking details</summary>
                  <p className="mt-2">{b.description}</p>
                  <p>Customer: {c?.email}</p>
                  <p>Service address: {b.address.line}</p>
                  <p>Invoice: {b.invoiceId ?? "Not issued"}</p>
                  <ul>
                    {b.progress.map((pg) => (
                      <li key={pg.id}>{pg.note}</li>
                    ))}
                  </ul>
                </details>
              </SectionCard>
            );
          })}
      </div>
    </div>
  );
}
export function AdminReports() {
  const { state, resolveReport } = useApp();
  const [resolution, setResolution] = useState("");
  return (
    <div className="space-y-5">
      <PageHeader title="Reviews & reports" />
      <Textarea
        aria-label="Resolution note"
        value={resolution}
        onChange={(e) => setResolution(e.target.value)}
        placeholder="Resolution note"
      />
      {state.reports.map((r) => (
        <SectionCard
          key={r.id}
          title={r.reason}
          action={<Pill tone={r.status === "open" ? "warning" : "success"}>{r.status}</Pill>}
        >
          <p className="text-xs text-muted-foreground">
            {r.type} · {r.refId} · {formatDate(r.createdAt)}
          </p>
          <p className="mt-2 text-sm">{r.details}</p>
          {r.resolution && <p className="mt-2 text-sm text-success">{r.resolution}</p>}
          {r.status === "open" && (
            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                onClick={() =>
                  resolveReport(r.id, "resolved", resolution || "Reviewed by support.")
                }
              >
                Resolve
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  resolveReport(r.id, "dismissed", resolution || "No policy violation found.")
                }
              >
                Dismiss
              </Button>
              {r.type === "review" && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    resolveReport(
                      r.id,
                      "resolved",
                      resolution || "Content removed for moderation.",
                      true,
                    )
                  }
                >
                  Hide review
                </Button>
              )}
            </div>
          )}
        </SectionCard>
      ))}
    </div>
  );
}
export function AdminTransactions() {
  const { state } = useApp();
  const e = summarizeEarnings(state.transactions);
  return (
    <div className="space-y-5">
      <PageHeader title="Financial overview" />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total service value" value={formatINR(e.grossValue)} icon={Wallet} />
        <StatCard label="Commission" value={formatINR(e.commission)} icon={Wallet} />
        <StatCard
          label="Refunded"
          value={formatINR(
            state.transactions
              .filter((t) => t.status === "refunded")
              .reduce((s, t) => s + t.amount, 0),
          )}
          icon={Wallet}
        />
      </div>
      <SectionCard title="All transactions & refunds">
        <TransactionsTable transactions={state.transactions} providerView />
      </SectionCard>
    </div>
  );
}

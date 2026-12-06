import { useState } from "react";
import { Check, FileText, MessageSquare, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pill } from "@/components/common/bits";
import { useApp, type QuotationInput } from "@/context/app-store";
import { formatDateTime, formatINR } from "@/lib/format";
import { quotationTotal } from "@/lib/pricing";
import type { Booking, Quotation } from "@/lib/types";
import { cn } from "@/lib/utils";

const Q_TONE = { sent: "brand", accepted: "success", rejected: "danger", revision_requested: "warning", superseded: "neutral" } as const;
const Q_LABEL = { sent: "Awaiting response", accepted: "Accepted", rejected: "Rejected", revision_requested: "Revision requested", superseded: "Superseded" };

export function QuotationCard({ q, booking, role, onMessage }: { q: Quotation; booking: Booking; role: "customer" | "provider"; onMessage?: () => void }) {
  const { acceptQuotation, rejectQuotation, requestRevision } = useApp();
  const [mode, setMode] = useState<"none" | "revise" | "reject">("none");
  const [note, setNote] = useState("");
  const active = q.status === "sent" && booking.status === "quotation_received";
  const rows = [
    ["Labour charges", q.labour],
    ["Materials", q.materials],
    ["Visiting charges", q.visiting],
    ["Other charges", q.other],
  ] as const;
  return (
    <div className={cn("rounded-2xl border p-4", active ? "border-primary/40 bg-secondary/30" : "bg-card", q.status === "superseded" && "opacity-70")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-semibold"><FileText className="size-4 text-primary" /> Quotation v{q.version}</p>
        <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{formatDateTime(q.createdAt)}</span><Pill tone={Q_TONE[q.status]}>{Q_LABEL[q.status]}</Pill></div>
      </div>
      <p className="mt-2 text-sm">{q.description}</p>
      <dl className="mt-3 space-y-1 text-sm">
        {rows.map(([k, v]) => v > 0 && <div key={k} className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd>{formatINR(v)}</dd></div>)}
        <div className="flex justify-between border-t pt-2 font-semibold"><dt>Total estimated price</dt><dd className="font-display text-lg">{formatINR(quotationTotal(q))}</dd></div>
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">Estimated completion: {q.estimatedTime}</p>
      {q.terms && <p className="text-xs text-muted-foreground">Terms: {q.terms}</p>}
      {q.customerNote && <p className="mt-2 rounded-lg bg-warning-soft p-2 text-xs text-warning-foreground">Customer note: {q.customerNote}</p>}
      {role === "customer" && active && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="success" onClick={() => { acceptQuotation(booking.id, q.id); toast.success("Quotation accepted", { description: "Waiting for the provider to confirm the booking." }); }}><Check /> Accept</Button>
            <Button variant="outline" onClick={() => setMode(mode === "revise" ? "none" : "revise")}><RefreshCw /> Request revision</Button>
            <Button variant="ghost" className="text-destructive" onClick={() => setMode(mode === "reject" ? "none" : "reject")}><X /> Reject</Button>
            {onMessage && <Button variant="ghost" onClick={onMessage}><MessageSquare /> Negotiate in chat</Button>}
          </div>
          {mode !== "none" && (
            <div className="space-y-2">
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={mode === "revise" ? "What should change? e.g. “Can we keep it under ₹25,000?”" : "Reason (optional)"} />
              <Button size="sm" variant={mode === "reject" ? "destructive" : "default"} disabled={mode === "revise" && note.trim().length < 5} onClick={() => {
                if (mode === "revise") { requestRevision(booking.id, q.id, note.trim()); toast.success("Revision requested"); }
                else { rejectQuotation(booking.id, q.id, note.trim() || undefined); toast("Quotation rejected"); }
                setMode("none"); setNote("");
              }}>{mode === "revise" ? "Send revision request" : "Reject quotation"}</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function QuotationForm({ booking, onDone, defaultVisiting = 0 }: { booking: Booking; onDone?: () => void; defaultVisiting?: number }) {
  const { sendQuotation } = useApp();
  const prev = [...booking.quotations].sort((a, b) => b.version - a.version)[0];
  const [f, setF] = useState({
    description: prev?.description ?? booking.title,
    labour: String(prev?.labour ?? ""),
    materials: String(prev?.materials ?? 0),
    visiting: String(prev?.visiting ?? defaultVisiting),
    other: String(prev?.other ?? 0),
    estimatedTime: prev?.estimatedTime ?? "",
    terms: prev?.terms ?? "Payment through SkillConnect after completion.",
  });
  const [err, setErr] = useState("");
  const num = (k: "labour" | "materials" | "visiting" | "other") => Math.max(0, Number(f[k]) || 0);
  const total = num("labour") + num("materials") + num("visiting") + num("other");
  const submit = () => {
    if (f.description.trim().length < 5) return setErr("Describe the work included.");
    if (num("labour") <= 0) return setErr("Labour charges must be greater than zero.");
    if (!f.estimatedTime.trim()) return setErr("Add an estimated completion time.");
    const input: QuotationInput = { description: f.description.trim(), labour: num("labour"), materials: num("materials"), visiting: num("visiting"), other: num("other"), estimatedTime: f.estimatedTime.trim(), terms: f.terms.trim() };
    sendQuotation(booking.id, input);
    toast.success(prev ? `Revised quotation v${prev.version + 1} sent` : "Quotation sent");
    onDone?.();
  };
  return (
    <div className="space-y-3">
      <div><Label htmlFor="qf-desc">Service description</Label><Textarea id="qf-desc" rows={2} className="mt-1.5" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["labour", "materials", "visiting", "other"] as const).map((k) => (
          <div key={k}><Label htmlFor={`qf-${k}`} className="capitalize">{k === "visiting" ? "Visiting" : k} (₹)</Label><Input id={`qf-${k}`} type="number" min={0} className="mt-1.5" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="qf-time">Estimated completion time</Label><Input id="qf-time" className="mt-1.5" value={f.estimatedTime} onChange={(e) => setF({ ...f, estimatedTime: e.target.value })} placeholder="e.g. 2 hours" /></div>
        <div><Label htmlFor="qf-terms">Terms & notes</Label><Input id="qf-terms" className="mt-1.5" value={f.terms} onChange={(e) => setF({ ...f, terms: e.target.value })} /></div>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="flex items-center justify-between rounded-xl bg-muted p-3">
        <span className="text-sm text-muted-foreground">Total estimated price</span>
        <span className="font-display text-xl font-semibold">{formatINR(total)}</span>
      </div>
      <Button onClick={submit}>{prev ? "Send revised quotation" : "Send quotation"}</Button>
    </div>
  );
}

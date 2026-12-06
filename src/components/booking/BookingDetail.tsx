import { required } from '@/lib/invariant';
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft, CalendarDays, Camera, Check, CheckCircle2, CircleAlert, CircleX, FileText, HelpCircle, IndianRupee, MapPin,
  MessageSquare, Phone, Play, Plus, Shield, Wallet, Zap, CalendarRange,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BookingStatusBadge, EmptyState, Pill, SectionCard, UserAvatar, VerificationBadges } from "@/components/common/bits";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ImageUpload } from "@/components/common/FileUpload";
import { InvoiceView } from "@/components/payment/InvoiceView";
import { PaymentDialog } from "@/components/payment/PaymentDialog";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ReviewItem } from "@/components/reviews/ReviewItem";
import { useApp, useSession } from "@/context/app-store";
import { getCategory } from "@/data/categories";
import { formatClock, formatDate, formatDateTime, formatINR, shortName } from "@/lib/format";
import { acceptedQuotation, agreedPrice, approvedAdditionalTotal, canReview, computeBill, pendingAdditionalTotal, splitCommission } from "@/lib/pricing";
import type { ProgressPhoto } from "@/lib/types";
import { ProgressTimeline } from "./ProgressTimeline";
import { QuotationCard, QuotationForm } from "./QuotationPanel";

const PRE_CONFIRM = ["request_sent", "pending", "provider_responded", "quotation_received", "accepted"];

export function BookingDetail({ bookingId, role }: { bookingId: string; role: "customer" | "provider" }) {
  const app = useApp();
  const { state } = app;
  const { user } = useSession();
  const navigate = useNavigate();
  const b = state.bookings.find((x) => x.id === bookingId);
  const [dialog, setDialog] = useState<null | "quote" | "start" | "update" | "extra" | "complete" | "details" | "question" | "issue">(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [stage, setStage] = useState<ProgressPhoto["stage"]>("during");

  const back = role === "customer" ? "/customer/bookings" : "/provider/bookings";
  if (!b) return <EmptyState title="Booking not found" description="It may have been removed." action={<Button asChild><Link to={back}>Back to bookings</Link></Button>} />;

  const provider = required(state.providers.find((p) => p.id === b.providerId));
  const customer = required(state.users.find((u) => u.id === b.customerId));
  const allowed = role === "customer" ? b.customerId === user?.id : provider.userId === user?.id;
  if (!allowed) return <EmptyState icon={Shield} title="This booking belongs to another account" description="Only the customer and provider on a booking can view it." action={<Button asChild><Link to={back}>Back to bookings</Link></Button>} />;

  const invoice = b.invoiceId ? state.invoices.find((i) => i.id === b.invoiceId) : undefined;
  const cat = getCategory(b.categoryId);
  const agreed = agreedPrice(b);
  const bill = computeBill(b);
  const accepted = acceptedQuotation(b);
  const sortedQuotes = [...b.quotations].sort((a, b2) => b2.version - a.version);
  const pendingCosts = b.additionalCosts.filter((c) => c.status === "pending");
  const reviews = state.reviews.filter((r) => r.bookingId === b.id);
  const reviewDir = role === "customer" ? "customer_to_provider" : "provider_to_customer";
  const mayReview = user ? canReview(b, state.reviews, reviewDir, user.id, provider.userId) : false;
  const showFullAddress = role === "customer" || !PRE_CONFIRM.includes(b.status) || b.status === "accepted";
  const tx = state.transactions.filter((t) => t.bookingId === b.id);
  const conv = state.conversations.find((c) => c.customerId === b.customerId && c.providerId === b.providerId);
  const lastMsgs = conv?.messages.slice(-3) ?? [];

  const openChat = (call = false) => {
    const c = app.getOrCreateConversation(b.customerId, b.providerId, b.id);
    void navigate({ to: role === "customer" ? "/customer/messages" : "/provider/messages", search: { c, call: call ? 1 : undefined } });
  };
  const reset = () => { setDialog(null); setText(""); setAmount(""); setReason(""); setPhotos([]); };
  const asPhotos = (s: ProgressPhoto["stage"]) => photos.map((url) => ({ url, stage: s }));

  // ---------- action panel ----------
  const actions: React.ReactNode[] = [];
  if (role === "provider") {
    if (b.status === "request_sent" || b.status === "pending") {
      if (b.status === "request_sent") {
        actions.push(<Button key="acc" variant="success" onClick={() => { app.providerRespond(b.id, "accept"); toast.success("Request accepted — send a quotation next."); }}><Check /> Accept request</Button>);
        actions.push(<Button key="ask" variant="outline" onClick={() => setDialog("details")}><HelpCircle /> Ask for more details</Button>);
        actions.push(<Button key="rej" variant="ghost" className="text-destructive" onClick={() => { app.providerRespond(b.id, "reject", "Not available for this request"); toast("Request declined"); }}><CircleX /> Reject</Button>);
      }
      if (b.status === "pending") actions.push(<Button key="q" onClick={() => setDialog("quote")}><FileText /> Send {b.quotations.length ? "revised " : ""}quotation</Button>);
    }
    if (b.status === "accepted" && !accepted) actions.push(<Button key="q" onClick={() => setDialog("quote")}><FileText /> Send quotation</Button>);
    if (b.status === "provider_responded") actions.push(<Button key="q" variant="outline" onClick={() => setDialog("quote")}><FileText /> Send quotation anyway</Button>);
    if (b.status === "accepted" && accepted && !b.providerConfirmed) actions.push(<Button key="conf" variant="success" onClick={() => { app.confirmBooking(b.id); toast.success("Booking confirmed"); }}><CheckCircle2 /> Confirm booking</Button>);
    if (b.status === "confirmed") actions.push(<Button key="start" variant="hero" onClick={() => { setStage("before"); setDialog("start"); }}><Play /> Mark work as started</Button>);
    if (b.status === "in_progress") {
      actions.push(<Button key="upd" variant="outline" onClick={() => { setStage("during"); setDialog("update"); }}><Camera /> Add progress update</Button>);
      actions.push(<Button key="extra" variant="outline" onClick={() => setDialog("extra")}><Plus /> Request additional cost</Button>);
      actions.push(<Button key="done" variant="success" onClick={() => { setStage("after"); setDialog("complete"); }}><CheckCircle2 /> Mark service completed</Button>);
    }
    if (b.status === "completed" && !invoice) actions.push(<Button key="inv" variant="hero" onClick={() => { const id = app.generateInvoice(b.id); toast.success(`Invoice ${id} generated`); }}><FileText /> Generate invoice ({formatINR(bill.total)})</Button>);
  } else {
    if (b.status === "provider_responded") actions.push(<Button key="det" onClick={() => setDialog("details")}><MessageSquare /> Reply with details</Button>);
    if (b.status === "in_progress") {
      actions.push(<Button key="q" variant="outline" onClick={() => setDialog("question")}><HelpCircle /> Ask a question</Button>);
      actions.push(<Button key="iss" variant="ghost" className="text-destructive" onClick={() => setDialog("issue")}><CircleAlert /> Report an issue</Button>);
    }
    if (b.status === "completed" && !b.customerConfirmedCompletion) {
      actions.push(<Button key="cc" variant="success" onClick={() => { app.confirmCompletion(b.id); toast.success("Thanks for confirming!"); }}><CheckCircle2 /> Confirm completion</Button>);
      actions.push(<Button key="iss" variant="ghost" className="text-destructive" onClick={() => setDialog("issue")}><CircleAlert /> Report an issue</Button>);
    }
    if (invoice?.status === "issued") actions.push(<Button key="ap" variant="hero" onClick={() => { app.approveInvoice(invoice.id); toast.success("Final bill approved"); }}><Check /> Approve final bill</Button>);
    if (invoice?.status === "approved") actions.push(<Button key="pay" variant="hero" onClick={() => setPayOpen(true)}><Wallet /> Pay {formatINR(invoice.total)}</Button>);
  }
  const canCancel = PRE_CONFIRM.includes(b.status) || b.status === "confirmed";

  return (
    <div className="space-y-6">
      <Link to={back} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All bookings</Link>

      <div className="surface overflow-hidden">
        <div className={b.mode === "quick" ? "bg-gradient-brand p-6 text-on-brand" : "bg-gradient-planned p-6"}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${b.mode === "quick" ? "text-brand-lavender" : "text-primary"}`}>
                {b.mode === "quick" ? <Zap className="size-3.5" /> : <CalendarRange className="size-3.5" />} {b.mode === "quick" ? "Quick Service" : "Planned Service"} · {cat?.name}
              </p>
              <h1 className="mt-1 text-2xl font-semibold">{b.title}</h1>
              <p className={`mt-1 font-mono text-sm ${b.mode === "quick" ? "text-on-brand-muted" : "text-muted-foreground"}`}>Booking ID {b.id} · created {formatDateTime(b.createdAt)}</p>
            </div>
            <BookingStatusBadge status={b.status} className="text-sm" />
          </div>
        </div>
        <div className="grid gap-4 p-6 md:grid-cols-4">
          <Info icon={CalendarDays} label="Date & time" value={`${formatDate(`${b.date}T12:00:00`)}, ${formatClock(b.time)}`} />
          <Info icon={MapPin} label="Location" value={showFullAddress ? `${b.address.line}, ${b.address.area}, ${b.address.city}` : `${b.address.area}, ${b.address.city} (full address after acceptance)`} />
          <Info icon={IndianRupee} label="Agreed price" value={agreed ? formatINR(agreed + approvedAdditionalTotal(b)) : b.budget ? `Budget ${formatINR(b.budget.min)}–${formatINR(b.budget.max)}` : "Awaiting quotation"} />
          <Info icon={Wallet} label="Payment" value={invoice ? (invoice.status === "paid" ? "Paid" : invoice.status === "approved" ? "Bill approved · unpaid" : "Invoice issued") : "Not invoiced yet"} />
        </div>
      </div>

      {(actions.length > 0 || canCancel) && (
        <div className="surface flex flex-wrap items-center gap-2 p-4">
          <span className="mr-2 text-sm font-semibold">Next steps</span>
          {actions}
          {canCancel && <Button variant="ghost" className="ml-auto text-muted-foreground" onClick={() => setCancelOpen(true)}>Cancel booking</Button>}
        </div>
      )}

      {b.status === "provider_responded" && b.infoRequest && (
        <div className="rounded-2xl border border-info/30 bg-info-soft p-4 text-sm text-info"><HelpCircle className="mr-1 inline size-4" /> Provider asked: “{b.infoRequest}”</div>
      )}
      {b.cancelReason && <div className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Cancelled: {b.cancelReason}</div>}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <SectionCard title="Service description">
            <p className="whitespace-pre-line text-sm leading-relaxed">{b.description}</p>
            {b.urgency && <Pill tone={b.urgency === "emergency" ? "danger" : b.urgency === "urgent" ? "warning" : "neutral"} className="mt-3 capitalize">{b.urgency}</Pill>}
            {b.notes && <p className="mt-3 text-sm text-muted-foreground">Notes: {b.notes}</p>}
            {b.referenceImages.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{b.referenceImages.map((src, i) => <img key={i} src={src} alt="Reference" className="size-24 rounded-lg object-cover" />)}</div>}
          </SectionCard>

          <SectionCard title="Quotations" description={sortedQuotes.length > 1 ? `${sortedQuotes.length} versions — full negotiation history` : undefined}>
            {sortedQuotes.length === 0 ? (
              <p className="text-sm text-muted-foreground">{role === "provider" ? "No quotation sent yet." : "The provider hasn't sent a quotation yet."}</p>
            ) : (
              <div className="space-y-3">{sortedQuotes.map((q) => <QuotationCard key={q.id} q={q} booking={b} role={role} onMessage={() => openChat()} />)}</div>
            )}
          </SectionCard>

          {(b.additionalCosts.length > 0 || b.status === "in_progress") && (
            <SectionCard title="Additional costs" description="Extra charges are only added to the bill after customer approval.">
              {b.additionalCosts.length === 0 ? <p className="text-sm text-muted-foreground">No additional costs requested.</p> : (
                <ul className="divide-y">
                  {b.additionalCosts.map((c) => (
                    <li key={c.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
                      <div className="flex-1"><p className="font-medium">{c.description} · {formatINR(c.amount)}</p><p className="text-sm text-muted-foreground">{c.reason}</p></div>
                      {c.status === "pending" && role === "customer" ? (
                        <div className="flex gap-2">
                          <Button size="sm" variant="success" onClick={() => { app.respondAdditionalCost(b.id, c.id, true); toast.success("Additional cost approved"); }}>Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => { app.respondAdditionalCost(b.id, c.id, false); toast("Additional cost declined"); }}>Decline</Button>
                        </div>
                      ) : <Pill tone={c.status === "approved" ? "success" : c.status === "rejected" ? "danger" : "warning"}>{c.status === "pending" ? "Awaiting customer approval" : c.status}</Pill>}
                    </li>
                  ))}
                </ul>
              )}
              {pendingCosts.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Pending: {formatINR(pendingAdditionalTotal(b))} — not included in the bill until approved.</p>}
            </SectionCard>
          )}

          <SectionCard title="Progress & updates" description="Photos are private to this booking.">
            <ProgressTimeline items={b.progress} />
          </SectionCard>

          {invoice && (
            <SectionCard title="Invoice">
              <InvoiceView invoice={invoice} booking={b} showCommission={role === "provider"} commissionRate={state.commissionRate} />
            </SectionCard>
          )}

          <SectionCard title="Trust & Feedback">
            {reviews.length > 0 && <div className="mb-4">{reviews.map((r) => <ReviewItem key={r.id} review={r} canRespond={role === "provider"} />)}</div>}
            {mayReview && user ? (
              <>
                <p className="mb-3 text-sm font-semibold">{role === "customer" ? `Review ${provider.name}` : `Share feedback about ${shortName(customer.name)}`}</p>
                <ReviewForm booking={b} direction={reviewDir} authorUserId={user.id} providerId={provider.id} />
              </>
            ) : reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">{b.status === "completed" ? "Feedback submitted." : "Both sides can leave feedback once the booking is completed."}</p>
            ) : null}
          </SectionCard>
        </div>

        <aside className="space-y-6">
          <SectionCard title={role === "customer" ? "Provider" : "Customer"}>
            {role === "customer" ? (
              <div>
                <div className="flex items-center gap-3"><UserAvatar name={provider.name} src={provider.avatar} size="lg" /><div><p className="font-semibold">{provider.name}</p><p className="text-sm text-muted-foreground">{provider.title}</p></div></div>
                <div className="mt-3"><VerificationBadges verification={provider.verification} compact /></div>
                <Button asChild variant="link" className="mt-1 px-0"><Link to="/providers/$providerId" params={{ providerId: provider.id }}>View profile</Link></Button>
              </div>
            ) : (
              <div className="flex items-center gap-3"><UserAvatar name={customer.name} src={customer.avatar} size="lg" /><div><p className="font-semibold">{shortName(customer.name)}</p><p className="text-sm text-muted-foreground">Customer since {formatDate(customer.createdAt)}</p></div></div>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => openChat()}><MessageSquare /> Message</Button>
              <Button variant="outline" onClick={() => openChat(true)}><Phone /> Call</Button>
            </div>
            <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><Shield className="size-3.5" /> Phone numbers stay private</p>
          </SectionCard>

          <SectionCard title="Price summary">
            <dl className="space-y-1.5 text-sm">
              {accepted ? (
                <>
                  <Row k="Labour" v={bill.labour} /><Row k="Materials" v={bill.materials} /><Row k="Visiting" v={bill.visiting} /><Row k="Other" v={bill.other} />
                  <Row k="Approved additional" v={bill.additional} />
                  <div className="flex justify-between border-t pt-2 font-semibold"><dt>Total</dt><dd>{formatINR(bill.total)}</dd></div>
                  {role === "provider" && (() => { const s = splitCommission(bill.total, state.commissionRate); return (<><div className="flex justify-between text-muted-foreground"><dt>Commission ({Math.round(state.commissionRate * 100)}%)</dt><dd>− {formatINR(s.commission)}</dd></div><div className="flex justify-between font-semibold text-success"><dt>Your earnings</dt><dd>{formatINR(s.providerEarning)}</dd></div></>); })()}
                </>
              ) : <p className="text-muted-foreground">Price is set once a quotation is accepted.</p>}
            </dl>
            {tx.length > 0 && (
              <ul className="mt-4 space-y-1 border-t pt-3 text-xs">
                {tx.map((t) => <li key={t.id} className="flex justify-between"><span>{t.id} · {t.method.toUpperCase()}</span><Pill tone={t.status === "success" ? "success" : t.status === "refunded" ? "info" : "danger"}>{t.status}</Pill></li>)}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Communication" action={<Button size="sm" variant="ghost" onClick={() => openChat()}>Open chat</Button>}>
            {lastMsgs.length ? (
              <ul className="space-y-2 text-sm">
                {lastMsgs.map((m) => <li key={m.id} className={m.senderUserId === user?.id ? "text-right" : ""}><span className={`inline-block rounded-xl px-3 py-1.5 ${m.senderUserId === user?.id ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{m.text}</span></li>)}
              </ul>
            ) : <p className="text-sm text-muted-foreground">No messages yet.</p>}
          </SectionCard>
        </aside>
      </div>

      {/* dialogs */}
      <Dialog open={dialog !== null} onOpenChange={(o) => !o && reset()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {{ quote: "Send quotation", start: "Start work", update: "Add progress update", extra: "Request additional cost", complete: "Mark service completed", details: role === "provider" ? "Ask the customer for details" : "Share more details", question: "Ask a question", issue: "Report an issue" }[dialog ?? "quote"]}
            </DialogTitle>
          </DialogHeader>
          {dialog === "quote" && <QuotationForm booking={b} defaultVisiting={provider.visitingCharge} onDone={reset} />}
          {dialog === "extra" && (
            <div className="space-y-3">
              <div><Label htmlFor="x-desc">What is the extra work?</Label><Input id="x-desc" className="mt-1.5" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Replace damaged wire (3 m)" /></div>
              <div><Label htmlFor="x-amt">Amount (₹)</Label><Input id="x-amt" type="number" min={1} className="mt-1.5" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
              <div><Label htmlFor="x-why">Why is it needed?</Label><Textarea id="x-why" rows={2} className="mt-1.5" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
              <p className="text-xs text-muted-foreground">The customer must approve this before it's added to the final bill.</p>
              <Button disabled={text.trim().length < 3 || !(Number(amount) > 0) || reason.trim().length < 5} onClick={() => { app.requestAdditionalCost(b.id, { description: text.trim(), amount: Number(amount), reason: reason.trim() }); toast.success("Sent for customer approval"); reset(); }}>Send for approval</Button>
            </div>
          )}
          {(dialog === "start" || dialog === "update" || dialog === "complete") && (
            <div className="space-y-3">
              <div><Label htmlFor="pg-note">Notes</Label><Textarea id="pg-note" rows={3} className="mt-1.5" value={text} onChange={(e) => setText(e.target.value)} placeholder={dialog === "complete" ? "Summary of work done" : "What's happening?"} /></div>
              {dialog === "update" && (
                <div className="flex gap-2">{(["before", "during", "after"] as const).map((s) => <Button key={s} size="sm" type="button" variant={stage === s ? "soft" : "ghost"} className="capitalize" onClick={() => setStage(s)}>{s}-service photos</Button>)}</div>
              )}
              <div><Label>{dialog === "start" ? "Before-service photos" : dialog === "complete" ? "After-service photos" : "Photos"}</Label><ImageUpload value={photos} onChange={setPhotos} className="mt-1.5" /></div>
              <Button disabled={dialog === "update" && !text.trim() && photos.length === 0} onClick={() => {
                if (dialog === "start") { app.startService(b.id, text.trim(), asPhotos("before")); toast.success("Work started"); }
                else if (dialog === "update") { app.addProgress(b.id, { type: "update", by: "provider", note: text.trim() || "Photos added", photos: asPhotos(stage) }); toast.success("Update shared with the customer"); }
                else { app.markCompleted(b.id, text.trim(), asPhotos("after")); toast.success("Marked as completed — generate the invoice next."); }
                reset();
              }}>{dialog === "start" ? "Start work" : dialog === "complete" ? "Mark completed" : "Post update"}</Button>
            </div>
          )}
          {(dialog === "details" || dialog === "question" || dialog === "issue") && (
            <div className="space-y-3">
              {dialog === "issue" && <div><Label htmlFor="is-r">Issue</Label><Input id="is-r" className="mt-1.5" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Work not completed as agreed" /></div>}
              <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={dialog === "details" && role === "provider" ? "What do you need to know?" : "Write here…"} aria-label="Message" />
              <Button disabled={text.trim().length < 5 || (dialog === "issue" && reason.trim().length < 3)} onClick={() => {
                if (dialog === "details") {
                  if (role === "provider") { app.providerRespond(b.id, "ask_details", text.trim()); toast.success("Question sent to customer"); }
                  else { app.customerProvideDetails(b.id, text.trim()); toast.success("Details shared with the provider"); }
                } else if (dialog === "question") { app.addProgress(b.id, { type: "question", by: "customer", note: text.trim() }); toast.success("Question sent"); }
                else if (user) { app.reportIssue(b.id, reason.trim(), text.trim(), user.id); toast.success("Issue reported. SkillConnect support will review it."); }
                reset();
              }}>Send</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={cancelOpen} onOpenChange={setCancelOpen} title="Cancel this booking?" description="The other party will be notified. See the cancellation policy for any applicable charges." confirmLabel="Cancel booking" destructive
        onConfirm={() => { app.cancelBooking(b.id, role === "customer" ? "Customer cancelled" : "Provider unavailable", role); toast("Booking cancelled"); }} />
      {invoice && <PaymentDialog invoice={invoice} open={payOpen} onOpenChange={setPayOpen} />}
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-4" /></span>
      <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-sm font-medium">{value}</p></div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: number }) {
  if (!v) return null;
  return <div className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd>{formatINR(v)}</dd></div>;
}

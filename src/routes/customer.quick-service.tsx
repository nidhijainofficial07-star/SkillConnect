import { required } from "@/lib/invariant";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleX,
  Clock,
  FileText,
  Loader2,
  MessageCircleQuestion,
  Radar,
  Send,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BookingStatusBadge,
  EmptyState,
  RatingSummary,
  SampleDataNote,
  SectionCard,
  UserAvatar,
  VerificationBadges,
} from "@/components/common/bits";
import { CategoryCard } from "@/components/common/CategoryCard";
import { ImageUpload } from "@/components/common/FileUpload";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { LocationPicker } from "@/components/customer/LocationPicker";
import { Stepper } from "@/components/customer/Stepper";
import { useApp, useSession } from "@/context/app-store";
import { QUICK_CATEGORIES, getCategory } from "@/data/categories";
import { formatINR } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { searchProviders } from "@/lib/marketplace";
import { latestQuotation, quotationTotal } from "@/lib/pricing";
import type { Address, Urgency } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customer/quick-service")({
  validateSearch: z.object({ provider: z.string().optional() }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Get Quick Service — SkillConnect" },
      {
        name: "description",
        content: "Request an available professional nearby for an urgent job.",
      },
      { property: "og:title", content: "Get Quick Service — SkillConnect" },
      {
        property: "og:description",
        content: "Request an available professional nearby for an urgent job.",
      },
    ],
  }),
  component: QuickService,
});

const STEPS = ["Service", "Problem", "Location", "Providers", "Track"];

function QuickService() {
  const { provider: preProvider } = Route.useSearch();
  const { state, createBooking } = useApp();
  const { user } = useSession();
  const pre = preProvider ? state.providers.find((p) => p.id === preProvider) : undefined;
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<string | null>(pre?.categoryId ?? null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [urgency, setUrgency] = useState<Urgency>("urgent");
  const [budget, setBudget] = useState("");
  const [address, setAddress] = useState<Address | null>(user?.addresses[0] ?? null);
  const [selected, setSelected] = useState<string | null>(pre?.id ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (step === 3) {
      setSearching(true);
      const t = window.setTimeout(() => setSearching(false), 1400);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [step]);

  const matches = useMemo(
    () =>
      address && category
        ? searchProviders(
            state.providers,
            state.reviews,
            { category, quickOnly: true, sort: "distance" },
            address.geo,
          ).filter(
            (m) =>
              m.provider.userId !== user?.id &&
              (m.distance ?? 0) <= Math.max(m.provider.maxRadiusKm, 15),
          )
        : [],
    [address, category, state.providers, state.reviews, user?.id],
  );

  const next = () => {
    const er: Record<string, string> = {};
    if (step === 0 && !category) er["category"] = "Choose a service to continue.";
    if (step === 1) {
      if (title.trim().length < 4)
        er["title"] = "Briefly describe what you need (e.g. “Fan not working”).";
      if (desc.trim().length < 10)
        er["desc"] = "Add a few more details so the provider can prepare.";
      if (budget && (Number(budget) < 0 || Number.isNaN(Number(budget))))
        er["budget"] = "Enter a valid amount.";
    }
    if (step === 2 && !address) er["address"] = "Choose or enter the service location.";
    setErrors(er);
    if (Object.keys(er).length === 0) setStep((s) => s + 1);
  };

  const send = () => {
    if (!selected || !category || !address || !user) return;
    const prov = state.providers.find((p) => p.id === selected);
    if (!prov?.online) {
      toast.error(
        `${prov?.name ?? "This provider"} is offline right now. Choose someone available.`,
      );
      return;
    }
    const now = new Date();
    const b = Number(budget);
    const id = createBooking({
      mode: "quick",
      customerId: user.id,
      providerId: selected,
      categoryId: category,
      title: title.trim(),
      description: desc.trim(),
      urgency,
      address,
      date: now.toISOString().slice(0, 10),
      time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      ...(b > 0 ? { budget: { min: Math.round(b * 0.8), max: b } } : {}),
      referenceImages: photos,
    });
    setBookingId(id);
    setStep(4);
    toast.success("Request sent", { description: `${prov.name} has been notified.` });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-gradient-brand text-on-brand shadow-glow">
          <Zap className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold">Get Quick Service</h1>
          <p className="text-sm text-muted-foreground">
            Request a nearby professional who's available right now.
          </p>
        </div>
      </div>
      <Stepper steps={STEPS} current={step} />

      {step === 0 && (
        <SectionCard title="What do you need help with?">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {QUICK_CATEGORIES.map((c) => (
              <CategoryCard
                key={c.id}
                category={c}
                selected={category === c.id}
                onClick={() => setCategory(c.id)}
              />
            ))}
          </div>
          {errors["category"] && (
            <p className="mt-3 text-sm text-destructive">{errors["category"]}</p>
          )}
        </SectionCard>
      )}

      {step === 1 && (
        <SectionCard title="Describe the problem" description={getCategory(category ?? "")?.name}>
          <div className="space-y-4">
            <div>
              <Label htmlFor="q-title">Service requirement</Label>
              <Input
                id="q-title"
                className="mt-1.5"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Switchboard sparking in bedroom"
                aria-invalid={!!errors["title"]}
              />
              {errors["title"] && (
                <p className="mt-1 text-xs text-destructive">{errors["title"]}</p>
              )}
            </div>
            <div>
              <Label htmlFor="q-desc">Problem description</Label>
              <Textarea
                id="q-desc"
                className="mt-1.5"
                rows={4}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="When did it start? Anything already tried?"
                aria-invalid={!!errors["desc"]}
              />
              {errors["desc"] && <p className="mt-1 text-xs text-destructive">{errors["desc"]}</p>}
            </div>
            <div>
              <Label>Photos (optional)</Label>
              <ImageUpload value={photos} onChange={setPhotos} className="mt-1.5" max={3} />
            </div>
            <div>
              <Label>Urgency</Label>
              <div className="mt-1.5 grid grid-cols-3 gap-2" role="radiogroup">
                {(["normal", "urgent", "emergency"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    role="radio"
                    aria-checked={urgency === u}
                    onClick={() => setUrgency(u)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-sm font-medium capitalize transition-colors",
                      urgency === u
                        ? u === "emergency"
                          ? "border-destructive bg-destructive-soft text-destructive"
                          : "border-primary bg-secondary text-primary"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    {u === "normal" ? "Today" : u === "urgent" ? "Within 2 hours" : "Emergency"}
                  </button>
                ))}
              </div>
            </div>
            <div className="max-w-xs">
              <Label htmlFor="q-budget">Approximate budget (optional, ₹)</Label>
              <Input
                id="q-budget"
                type="number"
                min={0}
                className="mt-1.5"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. 1000"
              />
              {errors["budget"] && (
                <p className="mt-1 text-xs text-destructive">{errors["budget"]}</p>
              )}
            </div>
          </div>
        </SectionCard>
      )}

      {step === 2 && (
        <SectionCard
          title="Where is the service needed?"
          description="Distance to providers is measured from this address."
        >
          <LocationPicker saved={user?.addresses ?? []} value={address} onChange={setAddress} />
          {errors["address"] && (
            <p className="mt-3 text-sm text-destructive">{errors["address"]}</p>
          )}
        </SectionCard>
      )}

      {step === 3 && (
        <SectionCard
          title="Available providers nearby"
          description={`${getCategory(category ?? "")?.name} · near ${address?.area}`}
          action={<SampleDataNote />}
        >
          {searching ? (
            <div className="flex flex-col items-center py-14 text-center">
              <span className="relative grid size-20 place-items-center">
                <span className="absolute inset-0 rounded-full bg-primary/30 animate-pulse-ring" />
                <span className="grid size-16 place-items-center rounded-full bg-gradient-primary text-primary-foreground">
                  <Radar className="size-7" />
                </span>
              </span>
              <p className="mt-6 font-semibold">Searching for providers…</p>
              <p className="text-sm text-muted-foreground">
                Checking who's online near {address?.area}
              </p>
            </div>
          ) : matches.length === 0 ? (
            <EmptyState
              title="No Quick Service providers nearby"
              description="Try another location, or plan the service for later."
              action={
                <Button asChild>
                  <Link to="/customer/plan-service" search={{}}>
                    Plan a Service instead
                  </Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {matches.map(({ provider: p, distance, rating }) => (
                <label
                  key={p.id}
                  className={cn(
                    "flex cursor-pointer flex-col gap-3 rounded-2xl border-2 bg-card p-4 transition-colors sm:flex-row sm:items-center",
                    selected === p.id
                      ? "border-primary bg-secondary/50"
                      : "border-border hover:border-primary/40",
                    !p.online && "opacity-60",
                  )}
                >
                  <input
                    type="radio"
                    name="provider"
                    className="sr-only"
                    checked={selected === p.id}
                    onChange={() => setSelected(p.id)}
                    disabled={!p.online}
                  />
                  <UserAvatar name={p.name} src={p.avatar} size="md" online={p.online} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{p.name}</p>
                      <RatingSummary average={rating.average} count={rating.count} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {p.title} · {p.experienceYears} yrs ·{" "}
                      {distance !== null ? formatDistance(distance) : ""} away
                    </p>
                    <div className="mt-1.5">
                      <VerificationBadges verification={p.verification} compact />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Estimate</p>
                    <p className="font-semibold">
                      {formatINR(p.startingPrice)}–
                      {formatINR(Math.min(p.priceRange[1], p.startingPrice * 8))}
                    </p>
                    <p
                      className={cn(
                        "text-xs font-medium",
                        p.online ? "text-success" : "text-muted-foreground",
                      )}
                    >
                      {p.online ? `Available · ~${p.responseTimeMins} min response` : "Offline"}
                    </p>
                  </div>
                  {selected === p.id && <Check className="size-5 text-primary" />}
                </label>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {step === 4 && bookingId && (
        <RequestTracker
          bookingId={bookingId}
          onRetry={() => {
            setSelected(null);
            setBookingId(null);
            setStep(3);
          }}
        />
      )}

      {step < 4 && (
        <div className="mt-6 flex justify-between">
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft /> Back
          </Button>
          {step < 3 ? (
            <Button onClick={next}>
              Continue <ArrowRight />
            </Button>
          ) : (
            <Button variant="hero" onClick={send} disabled={!selected || searching}>
              <Send /> Send request
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function RequestTracker({ bookingId, onRetry }: { bookingId: string; onRetry: () => void }) {
  const { state, providerRespond, sendQuotation, cancelBooking } = useApp();
  const [cancelOpen, setCancelOpen] = useState(false);
  const b = state.bookings.find((x) => x.id === bookingId);
  if (!b) return null;
  const p = required(state.providers.find((x) => x.id === b.providerId));
  const q = latestQuotation(b);
  const steps = [
    { key: "sent", label: "Request Sent", done: true },
    {
      key: "accepted",
      label:
        b.status === "rejected"
          ? "Provider Rejected"
          : b.status === "provider_responded"
            ? "Provider Asked for More Details"
            : "Provider Accepted",
      done: !["request_sent"].includes(b.status),
    },
    { key: "quote", label: "Quotation Received", done: b.quotations.length > 0 },
    {
      key: "confirmed",
      label: "Booking Confirmed",
      done: ["confirmed", "in_progress", "completed"].includes(b.status),
    },
  ];
  const pending = [
    "request_sent",
    "pending",
    "provider_responded",
    "accepted",
    "quotation_received",
  ].includes(b.status);

  const simulateQuote = () => {
    const labour = Math.max(p.startingPrice, 400);
    sendQuotation(b.id, {
      description: `${b.title} — inspection, repair and testing`,
      labour,
      materials: Math.round(labour * 0.5),
      visiting: p.visitingCharge,
      other: 0,
      estimatedTime: "1–2 hours",
      terms: "Materials billed at MRP. 30-day workmanship warranty.",
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <SectionCard title="Request tracking" action={<BookingStatusBadge status={b.status} />}>
        <div className="mb-5 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
          <UserAvatar name={p.name} src={p.avatar} online={p.online} />
          <div className="flex-1">
            <p className="font-semibold">{p.name}</p>
            <p className="text-sm text-muted-foreground">
              {p.title} · Booking {b.id}
            </p>
          </div>
        </div>
        <ol className="space-y-4">
          {steps.map((s, i) => {
            const failed = s.key === "accepted" && b.status === "rejected";
            return (
              <li key={s.key} className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-full",
                    failed
                      ? "bg-destructive-soft text-destructive"
                      : s.done
                        ? "bg-success text-success-foreground"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {failed ? (
                    <CircleX className="size-4" />
                  ) : s.done ? (
                    <Check className="size-4" />
                  ) : i === steps.findIndex((x) => !x.done) ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Clock className="size-4" />
                  )}
                </span>
                <span className={cn("text-sm", s.done ? "font-semibold" : "text-muted-foreground")}>
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
        {b.status === "provider_responded" && b.infoRequest && (
          <p className="mt-4 rounded-xl bg-info-soft p-3 text-sm text-info">
            <MessageCircleQuestion className="mr-1 inline size-4" /> {b.infoRequest} — reply from
            the booking page.
          </p>
        )}
        {q && b.status === "quotation_received" && (
          <div className="mt-5 rounded-xl border-2 border-primary/30 bg-secondary/40 p-4">
            <p className="text-sm font-semibold">
              <FileText className="mr-1 inline size-4" /> Quotation v{q.version}:{" "}
              {formatINR(quotationTotal(q))}
            </p>
            <p className="text-sm text-muted-foreground">{q.description}</p>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/customer/bookings/$bookingId" params={{ bookingId: b.id }}>
              Open booking details
            </Link>
          </Button>
          {b.status === "rejected" && (
            <Button variant="outline" onClick={onRetry}>
              Choose another provider
            </Button>
          )}
          {pending && (
            <Button
              variant="ghost"
              className="text-destructive"
              onClick={() => setCancelOpen(true)}
            >
              Cancel request
            </Button>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="Demo controls"
        description="No real provider is contacted. Simulate their response, or log in as the provider to respond yourself."
      >
        <div className="grid gap-2">
          <Button
            variant="outline"
            disabled={b.status !== "request_sent"}
            onClick={() => providerRespond(b.id, "accept", "On my way shortly.")}
          >
            <ShieldCheck /> Provider accepts
          </Button>
          <Button
            variant="outline"
            disabled={b.status !== "request_sent"}
            onClick={() =>
              providerRespond(
                b.id,
                "ask_details",
                "Is the main switch currently off? Please share a photo of the board.",
              )
            }
          >
            <MessageCircleQuestion /> Provider asks for details
          </Button>
          <Button
            variant="outline"
            disabled={b.status !== "request_sent"}
            onClick={() => providerRespond(b.id, "reject", "Already on another job.")}
          >
            <CircleX /> Provider rejects
          </Button>
          <Button
            variant="outline"
            disabled={!["accepted", "pending", "provider_responded"].includes(b.status)}
            onClick={simulateQuote}
          >
            <FileText /> Provider sends quotation
          </Button>
        </div>
      </SectionCard>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this request?"
        description="The provider will be notified. Cancelling before confirmation is free."
        confirmLabel="Cancel request"
        destructive
        onConfirm={() => {
          cancelBooking(b.id, "Cancelled by customer before confirmation", "customer");
          toast("Request cancelled");
        }}
      />
    </div>
  );
}

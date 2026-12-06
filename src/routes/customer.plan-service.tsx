import { required } from "@/lib/invariant";
import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarRange,
  Check,
  GitCompare,
  MessageSquare,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  EmptyState,
  RatingSummary,
  SampleDataNote,
  SectionCard,
  UserAvatar,
  VerificationBadges,
  isFullyVerified,
} from "@/components/common/bits";
import { ImageUpload } from "@/components/common/FileUpload";
import { SaveButton } from "@/components/common/ProviderCard";
import { LocationPicker } from "@/components/customer/LocationPicker";
import { Stepper } from "@/components/customer/Stepper";
import { useApp, useSession } from "@/context/app-store";
import { PLANNED_CATEGORIES, getCategory } from "@/data/categories";
import { formatDate, formatINR } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { isAvailableOn, searchProviders } from "@/lib/marketplace";
import type { Address } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customer/plan-service")({
  validateSearch: z.object({ provider: z.string().optional() }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Plan a Service — SkillConnect" },
      {
        name: "description",
        content: "Describe your requirement, compare professionals and request quotations.",
      },
      { property: "og:title", content: "Plan a Service — SkillConnect" },
      {
        property: "og:description",
        content: "Describe your requirement, compare professionals and request quotations.",
      },
    ],
  }),
  component: PlanService,
});

function PlanService() {
  const { provider: preId } = Route.useSearch();
  const { state, createBooking, getOrCreateConversation } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  const pre = preId ? state.providers.find((p) => p.id === preId) : undefined;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    category: pre?.categoryId ?? "",
    title: "",
    details: "",
    date: "",
    time: "11:00",
    min: "",
    max: "",
    notes: "",
  });
  const [address, setAddress] = useState<Address | null>(user?.addresses[0] ?? null);
  const [images, setImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [compare, setCompare] = useState<string[]>(pre ? [pre.id] : []);
  const [sentIds, setSentIds] = useState<string[]>([]);
  const today = useMemo(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10), []);

  const matches = useMemo(
    () =>
      form.category && address
        ? searchProviders(
            state.providers,
            state.reviews,
            { category: form.category },
            address.geo,
          ).filter((m) => m.provider.userId !== user?.id)
        : [],
    [form.category, address, state.providers, state.reviews, user?.id],
  );
  const compared = matches.filter((m) => compare.includes(m.provider.id));

  const validate = () => {
    const er: Record<string, string> = {};
    if (!form.category) er["category"] = "Choose a service category.";
    if (form.title.trim().length < 4) er["title"] = "Give your requirement a short title.";
    if (form.details.trim().length < 15)
      er["details"] = "Describe the requirement in a little more detail.";
    if (!form.date) er["date"] = "Pick a preferred date.";
    else if (form.date < today) er["date"] = "Choose a future date.";
    if (!address) er["address"] = "Choose the service location.";
    const min = Number(form.min),
      max = Number(form.max);
    if (!form.min || !form.max) er["budget"] = "Enter a budget range.";
    else if (min <= 0 || max < min)
      er["budget"] = "Maximum must be greater than or equal to minimum.";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const toggleCompare = (id: string) =>
    setCompare((c) =>
      c.includes(id)
        ? c.filter((x) => x !== id)
        : c.length >= 3
          ? (toast("Compare up to 3 professionals"), c)
          : [...c, id],
    );

  const requestQuotes = (ids: string[]) => {
    if (!user || !address) return;
    const fresh = ids.filter((id) => !sentIds.includes(id));
    if (!fresh.length) return;
    for (const pid of fresh) {
      createBooking({
        mode: "planned",
        customerId: user.id,
        providerId: pid,
        categoryId: form.category,
        title: form.title.trim(),
        description: form.details.trim(),
        address,
        date: form.date,
        time: form.time,
        budget: { min: Number(form.min), max: Number(form.max) },
        ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
        referenceImages: images,
      });
    }
    setSentIds((s) => [...s, ...fresh]);
    toast.success(
      `Quotation request sent to ${fresh.length} professional${fresh.length > 1 ? "s" : ""}`,
      { description: "You'll be notified when quotations arrive." },
    );
  };

  const message = (pid: string) => {
    if (!user) return;
    const c = getOrCreateConversation(user.id, pid);
    void navigate({ to: "/customer/messages", search: { c } });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 rounded-3xl border-2 border-primary/15 bg-gradient-planned p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-card text-primary shadow-soft">
            <CalendarRange className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold">Plan a Service</h1>
            <p className="text-sm text-muted-foreground">
              Describe what you need, compare professionals and negotiate quotations before you
              book.
            </p>
          </div>
        </div>
      </div>
      <Stepper
        steps={["Your requirement", "Compare professionals", "Quotations requested"]}
        current={step}
      />

      {step === 0 && (
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <SectionCard title="Requirement details">
            <div className="space-y-4">
              <div>
                <Label htmlFor="p-cat">Service category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger id="p-cat" className="mt-1.5">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {PLANNED_CATEGORIES.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors["category"] && (
                  <p className="mt-1 text-xs text-destructive">{errors["category"]}</p>
                )}
              </div>
              <div>
                <Label htmlFor="p-title">Title</Label>
                <Input
                  id="p-title"
                  className="mt-1.5"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Engagement ceremony photography"
                />
                {errors["title"] && (
                  <p className="mt-1 text-xs text-destructive">{errors["title"]}</p>
                )}
              </div>
              <div>
                <Label htmlFor="p-details">Detailed requirement</Label>
                <Textarea
                  id="p-details"
                  rows={5}
                  className="mt-1.5"
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  placeholder="Guest count, style, duration, deliverables…"
                />
                {errors["details"] && (
                  <p className="mt-1 text-xs text-destructive">{errors["details"]}</p>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="p-date">Preferred date</Label>
                  <Input
                    id="p-date"
                    type="date"
                    min={today}
                    className="mt-1.5"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                  {errors["date"] && (
                    <p className="mt-1 text-xs text-destructive">{errors["date"]}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="p-time">Preferred time</Label>
                  <Input
                    id="p-time"
                    type="time"
                    className="mt-1.5"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>Budget range (₹)</Label>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    min={0}
                    placeholder="Min"
                    aria-label="Minimum budget"
                    value={form.min}
                    onChange={(e) => setForm({ ...form, min: e.target.value })}
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Max"
                    aria-label="Maximum budget"
                    value={form.max}
                    onChange={(e) => setForm({ ...form, max: e.target.value })}
                  />
                </div>
                {errors["budget"] && (
                  <p className="mt-1 text-xs text-destructive">{errors["budget"]}</p>
                )}
              </div>
              <div>
                <Label htmlFor="p-notes">Additional notes</Label>
                <Textarea
                  id="p-notes"
                  rows={2}
                  className="mt-1.5"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div>
                <Label>Reference images (optional)</Label>
                <ImageUpload value={images} onChange={setImages} className="mt-1.5" />
              </div>
            </div>
          </SectionCard>
          <SectionCard title="Service location">
            <LocationPicker saved={user?.addresses ?? []} value={address} onChange={setAddress} />
            {errors["address"] && (
              <p className="mt-3 text-sm text-destructive">{errors["address"]}</p>
            )}
          </SectionCard>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {matches.length} {getCategory(form.category)?.name.toLowerCase()} professionals ·{" "}
              {formatDate(`${form.date}T12:00:00`)} · near {address?.area}
            </p>
            <SampleDataNote />
          </div>
          {matches.length === 0 ? (
            <EmptyState
              title="No professionals found for this category yet"
              description="Try another category or location."
              action={<Button onClick={() => setStep(0)}>Edit requirement</Button>}
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {matches.map(({ provider: p, rating, distance }) => {
                const avail = isAvailableOn(p, form.date);
                const sent = sentIds.includes(p.id);
                return (
                  <article
                    key={p.id}
                    className={cn(
                      "surface flex flex-col p-5",
                      compare.includes(p.id) && "ring-2 ring-primary",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar name={p.name} src={p.avatar} size="lg" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-sm text-muted-foreground">{p.title}</p>
                        <RatingSummary average={rating.average} count={rating.count} />
                      </div>
                      <SaveButton providerId={p.id} />
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{p.about}</p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{p.experienceYears} yrs</span>
                      <span>{distance !== null ? formatDistance(distance) : ""}</span>
                      <span>From {formatINR(p.startingPrice)}</span>
                      <span className={avail ? "text-success" : "text-destructive"}>
                        {avail ? "Available on your date" : "Not available on your date"}
                      </span>
                    </div>
                    {p.portfolio[0] && (
                      <img
                        src={p.portfolio[0].image}
                        alt={p.portfolio[0].title}
                        className="mt-3 aspect-[16/9] w-full rounded-xl object-cover"
                        loading="lazy"
                      />
                    )}
                    <div className="mt-3">
                      <VerificationBadges verification={p.verification} compact />
                    </div>
                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-4">
                      <label className="mr-auto flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={compare.includes(p.id)}
                          onCheckedChange={() => toggleCompare(p.id)}
                        />{" "}
                        Compare
                      </label>
                      <Button asChild variant="ghost" size="sm">
                        <Link to="/providers/$providerId" params={{ providerId: p.id }}>
                          Profile
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => message(p.id)}
                        aria-label={`Message ${p.name}`}
                      >
                        <MessageSquare />
                      </Button>
                      <Button size="sm" disabled={sent} onClick={() => requestQuotes([p.id])}>
                        {sent ? (
                          <>
                            <Check /> Requested
                          </>
                        ) : (
                          "Request quote"
                        )}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {compared.length > 0 && (
            <SectionCard
              title="Compare professionals"
              action={
                <Button variant="ghost" size="sm" onClick={() => setCompare([])}>
                  <X /> Clear
                </Button>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-2 pr-4 font-medium text-muted-foreground">&nbsp;</th>
                      {compared.map((m) => (
                        <th key={m.provider.id} className="py-2 pr-4">
                          <div className="flex items-center gap-2">
                            <UserAvatar name={m.provider.name} src={m.provider.avatar} size="sm" />
                            {m.provider.name}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[
                      {
                        k: "Experience",
                        v: (m: (typeof compared)[number]) => `${m.provider.experienceYears} years`,
                      },
                      {
                        k: "Rating",
                        v: (m: (typeof compared)[number]) =>
                          m.rating.count
                            ? `${m.rating.average.toFixed(1)} ★ (${m.rating.count})`
                            : "No reviews yet",
                      },
                      {
                        k: "Starting price",
                        v: (m: (typeof compared)[number]) => formatINR(m.provider.startingPrice),
                      },
                      {
                        k: "Price range",
                        v: (m: (typeof compared)[number]) =>
                          `${formatINR(m.provider.priceRange[0])} – ${formatINR(m.provider.priceRange[1])}`,
                      },
                      {
                        k: "Packages",
                        v: (m: (typeof compared)[number]) =>
                          m.provider.packages
                            .map((p) => `${p.name} (${formatINR(p.price)})`)
                            .join(", ") || "—",
                      },
                      {
                        k: "Portfolio items",
                        v: (m: (typeof compared)[number]) => String(m.provider.portfolio.length),
                      },
                      {
                        k: "Distance",
                        v: (m: (typeof compared)[number]) =>
                          m.distance !== null ? formatDistance(m.distance) : "—",
                      },
                      {
                        k: "Available on date",
                        v: (m: (typeof compared)[number]) =>
                          isAvailableOn(m.provider, form.date) ? "Yes" : "No",
                      },
                      {
                        k: "Verification",
                        v: (m: (typeof compared)[number]) =>
                          isFullyVerified(m.provider.verification)
                            ? "All 3 checks approved"
                            : "Partially verified",
                      },
                    ].map((row) => (
                      <tr key={row.k}>
                        <td className="py-2.5 pr-4 font-medium text-muted-foreground">{row.k}</td>
                        {compared.map((m) => (
                          <td key={m.provider.id} className="py-2.5 pr-4">
                            {row.v(m)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button
                className="mt-4"
                variant="hero"
                onClick={() => requestQuotes(compared.map((m) => m.provider.id))}
              >
                <Send /> Request quotations from selected ({compared.length})
              </Button>
            </SectionCard>
          )}
        </div>
      )}

      {step === 2 && (
        <SectionCard title="Quotation requests sent">
          <p className="text-sm text-muted-foreground">
            Each professional receives your requirement and can reply with a quotation. You can
            negotiate, request revisions, then accept one to confirm.
          </p>
          <ul className="mt-4 divide-y">
            {state.bookings
              .filter(
                (b) =>
                  b.customerId === user?.id &&
                  sentIds.includes(b.providerId) &&
                  b.title === form.title.trim(),
              )
              .map((b) => {
                const p = required(state.providers.find((x) => x.id === b.providerId));
                return (
                  <li key={b.id} className="flex items-center gap-3 py-3">
                    <UserAvatar name={p.name} src={p.avatar} size="sm" />
                    <div className="flex-1">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{b.id}</p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/customer/bookings/$bookingId" params={{ bookingId: b.id }}>
                        Open
                      </Link>
                    </Button>
                  </li>
                );
              })}
          </ul>
          <Button asChild className="mt-4">
            <Link to="/customer/bookings">Go to My Bookings</Link>
          </Button>
        </SectionCard>
      )}

      <div className="mt-6 flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          <ArrowLeft /> Back
        </Button>
        {step === 0 && (
          <Button onClick={() => validate() && setStep(1)}>
            Find professionals <ArrowRight />
          </Button>
        )}
        {step === 1 && (
          <Button
            onClick={() =>
              sentIds.length
                ? setStep(2)
                : toast.error("Request a quotation from at least one professional.")
            }
          >
            <GitCompare /> Done comparing
          </Button>
        )}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { RotateCcw, Search, SlidersHorizontal, TriangleAlert, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { EmptyState, SampleDataNote, SkeletonCard } from "@/components/common/bits";
import { ProviderCard } from "@/components/common/ProviderCard";
import { useApp, useSession } from "@/context/app-store";
import { CATEGORIES } from "@/data/categories";
import { LOCATIONS, findArea } from "@/data/locations";
import { searchProviders, type ProviderFilters } from "@/lib/marketplace";

const ANY = "__any";

export interface ExploreInitial {
  q?: string | undefined;
  category?: string | undefined;
  area?: string | undefined;
}

export function ExploreProviders({ initial }: { initial: ExploreInitial }) {
  const { state } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  const defaultArea = initial.area ?? user?.addresses[0]?.area ?? "Kothrud";
  const [area, setArea] = useState(defaultArea);
  const [f, setF] = useState<ProviderFilters>({ q: initial.q, category: initial.category, sort: "relevance", radiusKm: undefined });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setF((p) => ({ ...p, q: initial.q, category: initial.category }));
    if (initial.area) setArea(initial.area);
  }, [initial.q, initial.category, initial.area]);

  // brief simulated network latency so loading states are visible
  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(t);
  }, [f, area]);

  const from = findArea(area)?.geo;
  const results = useMemo(() => {
    try {
      return searchProviders(state.providers, state.reviews, f, from);
    } catch {
      return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.providers, state.reviews, f, area]);

  const set = (patch: Partial<ProviderFilters>) => setF((p) => ({ ...p, ...patch }));
  const clear = () => setF({ sort: "relevance" });
  const hasReviews = state.reviews.length > 0;

  const request = (providerId: string, quick: boolean) => {
    if (quick) void navigate({ to: "/customer/quick-service", search: { provider: providerId } });
    else void navigate({ to: "/customer/plan-service", search: { provider: providerId } });
  };

  const filters = (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="f-cat">Category</Label>
        <Select value={f.category ?? ANY} onValueChange={(v) => set({ category: v === ANY ? undefined : v })}>
          <SelectTrigger id="f-cat"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>All categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="f-area">Service address area</Label>
        <Select value={area} onValueChange={setArea}>
          <SelectTrigger id="f-area"><SelectValue /></SelectTrigger>
          <SelectContent>
            {LOCATIONS.map((l) => <SelectItem key={l.area} value={l.area}>{l.area}, {l.city}</SelectItem>)}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">Distances are measured from this address.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="f-rad">Distance radius</Label>
        <Select value={f.radiusKm ? String(f.radiusKm) : ANY} onValueChange={(v) => set({ radiusKm: v === ANY ? undefined : Number(v) })}>
          <SelectTrigger id="f-rad"><SelectValue /></SelectTrigger>
          <SelectContent>
            {[5, 10, 25, 50].map((r) => <SelectItem key={r} value={String(r)}>Within {r} km</SelectItem>)}
            <SelectItem value={ANY}>Any distance</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <Label htmlFor="f-min">Min budget (₹)</Label>
          <Input id="f-min" type="number" min={0} inputMode="numeric" value={f.minPrice ?? ""} onChange={(e) => set({ minPrice: e.target.value ? Number(e.target.value) : undefined })} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="f-max">Max budget (₹)</Label>
          <Input id="f-max" type="number" min={0} inputMode="numeric" value={f.maxPrice ?? ""} onChange={(e) => set({ maxPrice: e.target.value ? Number(e.target.value) : undefined })} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="f-exp">Experience</Label>
        <Select value={f.minExperience ? String(f.minExperience) : ANY} onValueChange={(v) => set({ minExperience: v === ANY ? undefined : Number(v) })}>
          <SelectTrigger id="f-exp"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any experience</SelectItem>
            {[2, 5, 8, 10].map((y) => <SelectItem key={y} value={String(y)}>{y}+ years</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="f-date">Available on date</Label>
        <Input id="f-date" type="date" value={f.date ?? ""} onChange={(e) => set({ date: e.target.value || undefined })} />
      </div>
      {hasReviews && (
        <div className="space-y-1.5">
          <Label htmlFor="f-rating">Minimum rating</Label>
          <Select value={f.minRating ? String(f.minRating) : ANY} onValueChange={(v) => set({ minRating: v === ANY ? undefined : Number(v) })}>
            <SelectTrigger id="f-rating"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>Any rating</SelectItem>
              {[3, 4, 4.5].map((r) => <SelectItem key={r} value={String(r)}>{r}★ & above</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex items-center justify-between">
        <Label htmlFor="f-online">Available now</Label>
        <Switch id="f-online" checked={!!f.availableOnly} onCheckedChange={(v) => set({ availableOnly: v || undefined })} />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="f-quick">Offers Quick Service</Label>
        <Switch id="f-quick" checked={!!f.quickOnly} onCheckedChange={(v) => set({ quickOnly: v || undefined })} />
      </div>
      <Button variant="outline" className="w-full" onClick={clear}>
        <RotateCcw /> Clear all filters
      </Button>
    </div>
  );

  return (
    <div>
      <div className="surface mb-6 flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search services" placeholder="Search by service, skill or name" className="h-11 border-0 pl-9 shadow-none focus-visible:ring-0" value={f.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} />
        </div>
        <div className="flex items-center gap-2">
          <Select value={f.sort ?? "relevance"} onValueChange={(v) => set({ sort: v as ProviderFilters["sort"] })}>
            <SelectTrigger className="h-11 w-44" aria-label="Sort by"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Sort: Relevance</SelectItem>
              <SelectItem value="distance">Sort: Distance</SelectItem>
              <SelectItem value="price">Sort: Price (low)</SelectItem>
              <SelectItem value="experience">Sort: Experience</SelectItem>
              <SelectItem value="rating">Sort: Rating</SelectItem>
            </SelectContent>
          </Select>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-11 lg:hidden"><SlidersHorizontal /> Filters</Button>
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto">
              <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
              <div className="px-4 pb-6">{filters}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        <aside className="surface hidden h-fit p-5 lg:block">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal className="size-4" /> Filters</h2>
          {filters}
        </aside>
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {loading ? "Searching…" : `${results.length} professional${results.length === 1 ? "" : "s"} near ${area}`}
            </p>
            <SampleDataNote>Sample professionals &amp; reviews</SampleDataNote>
          </div>
          {error ? (
            <EmptyState icon={TriangleAlert} title="Couldn't load professionals" description="Something went wrong while searching. Please try again." action={<Button onClick={() => setF({ ...f })}>Retry</Button>} />
          ) : loading ? (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}</div>
          ) : results.length === 0 ? (
            <EmptyState icon={Users} title="No professionals match these filters" description="Try widening the distance radius, changing the budget or clearing filters." action={<Button onClick={clear}>Clear all filters</Button>} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {results.map((m) => (
                <ProviderCard key={m.provider.id} provider={m.provider} rating={m.rating} distance={m.distance} onRequest={() => request(m.provider.id, m.provider.offersQuickService)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

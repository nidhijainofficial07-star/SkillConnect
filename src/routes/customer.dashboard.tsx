import { required } from "@/lib/invariant";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Bell, CalendarRange, Search, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  EmptyState,
  Pill,
  SampleDataNote,
  SectionCard,
  UserAvatar,
} from "@/components/common/bits";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { ProviderCard } from "@/components/common/ProviderCard";
import { BookingCard } from "@/components/booking/BookingCard";
import { useApp, useSession } from "@/context/app-store";
import { CATEGORIES } from "@/data/categories";
import { findArea } from "@/data/locations";
import { formatDate, formatINR, greeting, timeAgo } from "@/lib/format";
import { searchProviders } from "@/lib/marketplace";
import { providerRating } from "@/lib/pricing";
import type { Provider, Review } from "@/lib/types";

export const Route = createFileRoute("/customer/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Dashboard — SkillConnect" },
      { name: "description", content: "Your bookings, recommendations and activity." },
      { property: "og:title", content: "Dashboard — SkillConnect" },
      { property: "og:description", content: "Your bookings, recommendations and activity." },
    ],
  }),
  component: CustomerDashboard,
});

const ACTIVE = [
  "request_sent",
  "pending",
  "provider_responded",
  "quotation_received",
  "accepted",
  "in_progress",
];

function CustomerDashboard() {
  const { state } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [hour, setHour] = useState(9);
  const [now, setNow] = useState(0);
  useEffect(() => {
    setHour(new Date().getHours());
    setNow(Date.now());
  }, []);
  const u = required(user);
  const mine = state.bookings.filter((b) => b.customerId === u.id);
  const active = mine.filter((b) => ACTIVE.includes(b.status));
  const upcoming = mine
    .filter((b) => b.status === "confirmed")
    .sort((a, b) => a.date.localeCompare(b.date));
  const tx = state.transactions.filter((t) => t.customerId === u.id).slice(0, 4);
  const notes = state.notifications
    .filter((n) => n.userId === u.id && n.audience === "customer")
    .slice(0, 4);
  const geo =
    (u.addresses[0] && findArea(u.addresses[0].area)?.geo) ?? required(findArea("Kothrud")).geo;
  const recommended = useMemo(
    () =>
      searchProviders(state.providers, state.reviews, { city: u.addresses[0]?.city ?? "Pune" }, geo)
        .filter((m) => m.provider.userId !== u.id)
        .slice(0, 3),
    [state.providers, state.reviews, u, geo],
  );
  const viewed = (state.recentlyViewed[u.id] ?? [])
    .map((id) => state.providers.find((p) => p.id === id))
    .filter((p): p is Provider => !!p)
    .slice(0, 4);
  const saved = (state.saved[u.id] ?? [])
    .map((id) => state.providers.find((p) => p.id === id))
    .filter((p): p is Provider => !!p)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">
            {greeting(hour)}, {u.name.split(" ")[0]}!
          </h1>
          <p className="mt-1 text-muted-foreground">What can we help you get done today?</p>
        </div>
        <form
          className="flex w-full max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ to: "/customer/explore", search: { q: q || undefined } });
          }}
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a service"
              className="h-11 pl-9"
              aria-label="Search a service"
            />
          </div>
          <Button type="submit" size="lg">
            Search
          </Button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          to="/customer/quick-service"
          search={{}}
          className="group flex items-center gap-4 rounded-2xl bg-gradient-brand p-6 text-on-brand shadow-lifted transition-transform hover:-translate-y-0.5"
        >
          <span className="grid size-12 place-items-center rounded-xl bg-on-brand/15">
            <Zap className="size-6" />
          </span>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">Get Quick Service</h2>
            <p className="text-sm text-on-brand-muted">Nearby pros for urgent jobs</p>
          </div>
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          to="/customer/plan-service"
          search={{}}
          className="group flex items-center gap-4 rounded-2xl border-2 border-primary/20 bg-gradient-planned p-6 shadow-card transition-transform hover:-translate-y-0.5"
        >
          <span className="grid size-12 place-items-center rounded-xl bg-card text-primary">
            <CalendarRange className="size-6" />
          </span>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">Plan a Service</h2>
            <p className="text-sm text-muted-foreground">Compare and book ahead</p>
          </div>
          <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <SectionCard title="Popular categories">
        <div className="flex gap-3 overflow-x-auto pb-1">
          {CATEGORIES.slice(0, 10).map((c) => (
            <Link
              key={c.id}
              to="/customer/explore"
              search={{ category: c.id }}
              className="flex w-24 shrink-0 flex-col items-center gap-2 rounded-xl p-2 text-center transition-colors hover:bg-secondary"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-secondary text-primary">
                <CategoryIcon icon={c.icon} />
              </span>
              <span className="text-xs font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <SectionCard
            title="Active bookings"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/customer/bookings">View all</Link>
              </Button>
            }
          >
            {active.length ? (
              <div className="space-y-3">
                {active.slice(0, 4).map((b) => (
                  <BookingCard key={b.id} booking={b} role="customer" compact />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No active bookings"
                description="Requests and in-progress jobs appear here."
              />
            )}
          </SectionCard>
          <SectionCard title="Upcoming bookings">
            {upcoming.length ? (
              <div className="space-y-3">
                {upcoming.map((b) => (
                  <BookingCard key={b.id} booking={b} role="customer" compact />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No confirmed upcoming bookings.</p>
            )}
          </SectionCard>
          <SectionCard title="Recommended for you" action={<SampleDataNote />}>
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {recommended.map((m) => (
                <ProviderCard
                  key={m.provider.id}
                  provider={m.provider}
                  rating={m.rating}
                  distance={m.distance}
                />
              ))}
            </div>
          </SectionCard>
        </div>
        <div className="space-y-6">
          <SectionCard
            title="Notifications"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/customer/notifications">All</Link>
              </Button>
            }
          >
            {notes.length ? (
              <ul className="space-y-3">
                {notes.map((n) => (
                  <li key={n.id} className="flex gap-3">
                    <span
                      className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? "bg-muted-foreground/30" : "bg-primary"}`}
                    />
                    <div>
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-muted-foreground">{n.body}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {now ? timeAgo(n.createdAt, now) : formatDate(n.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Bell} title="All caught up" />
            )}
          </SectionCard>
          <SectionCard
            title="Recent transactions"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/customer/payments">All</Link>
              </Button>
            }
          >
            {tx.length ? (
              <ul className="divide-y">
                {tx.map((t) => (
                  <li key={t.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium">{t.bookingId}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(t.createdAt)} · {t.method.toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatINR(t.amount)}</p>
                      <Pill
                        tone={
                          t.status === "success"
                            ? "success"
                            : t.status === "refunded"
                              ? "info"
                              : "danger"
                        }
                      >
                        {t.status}
                      </Pill>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No payments yet.</p>
            )}
          </SectionCard>
          <SectionCard
            title="Saved professionals"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/customer/saved">All</Link>
              </Button>
            }
          >
            {saved.length ? (
              <PeopleList list={saved} reviews={state.reviews} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Tap the heart on any profile to save it.
              </p>
            )}
          </SectionCard>
          <SectionCard title="Recently viewed">
            {viewed.length ? (
              <PeopleList list={viewed} reviews={state.reviews} />
            ) : (
              <p className="text-sm text-muted-foreground">Profiles you open appear here.</p>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

function PeopleList({ list, reviews }: { list: Provider[]; reviews: Review[] }) {
  return (
    <ul className="space-y-3">
      {list.map((p) => {
        const r = providerRating(reviews, p.id);
        return (
          <li key={p.id}>
            <Link
              to="/providers/$providerId"
              params={{ providerId: p.id }}
              className="flex items-center gap-3 rounded-xl p-1 transition-colors hover:bg-secondary"
            >
              <UserAvatar name={p.name} src={p.avatar} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="truncate text-xs text-muted-foreground">{p.title}</p>
              </div>
              <span className="text-xs text-muted-foreground">
                {r.count ? `★ ${r.average.toFixed(1)}` : "New"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

import { required } from "@/lib/invariant";
import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  CalendarRange,
  CreditCard,
  FileText,
  Headphones,
  History,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
  ThumbsUp,
  Zap,
} from "lucide-react";

import heroImg from "@/assets/hero-professionals.jpg";
import providerImg from "@/assets/provider-cta.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { ProviderCard } from "@/components/common/ProviderCard";
import { SampleDataNote } from "@/components/common/bits";
import { useApp } from "@/context/app-store";
import { CATEGORIES } from "@/data/categories";
import { formatINR } from "@/lib/format";
import { searchProviders } from "@/lib/marketplace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillConnect — Find the Right Professional. Get Things Done." },
      {
        name: "description",
        content:
          "From urgent home repairs to planned events, book trusted professionals in Pune, Mumbai, Bengaluru, Delhi and Hyderabad.",
      },
      {
        property: "og:title",
        content: "SkillConnect — Connecting Skills. Creating Opportunities.",
      },
      {
        property: "og:description",
        content:
          "Get Quick Service for urgent repairs or Plan a Service with trusted professionals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const POPULAR = [
  "electrician",
  "plumbing",
  "cleaning",
  "ac-repair",
  "photography",
  "event-planning",
  "interior-design",
  "beauty-makeup",
  "catering",
  "appliance-repair",
  "tutoring",
  "fitness-training",
];

function Landing() {
  const navigate = useNavigate();
  const { state } = useApp();
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const featured = useMemo(
    () =>
      searchProviders(state.providers, state.reviews, { sort: "rating" })
        .filter((m) => m.provider.avatar)
        .slice(0, 4),
    [state.providers, state.reviews],
  );

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-soft">
        <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-primary shadow-soft">
              <Sparkles className="size-3.5" /> Connecting Skills. Creating Opportunities.
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.1] text-foreground sm:text-5xl lg:text-[3.4rem]">
              Find the Right Professional.{" "}
              <span className="text-gradient-brand">Get Things Done.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              From urgent home repairs to carefully planned events, connect with trusted
              professionals who make your work easier.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <Link
                to="/customer/quick-service"
                search={{}}
                className="group relative overflow-hidden rounded-2xl bg-gradient-brand p-5 text-on-brand shadow-lifted transition-transform hover:-translate-y-1"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-on-brand/15">
                  <Zap className="size-5" />
                </span>
                <h2 className="mt-4 text-lg font-semibold">Get Quick Service</h2>
                <p className="mt-1 text-sm text-on-brand-muted">
                  Urgent repairs — nearby pros accept in minutes.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                  Request now{" "}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
              <Link
                to="/customer/plan-service"
                search={{}}
                className="group rounded-2xl border-2 border-primary/20 bg-card p-5 shadow-card transition-all hover:-translate-y-1 hover:border-primary/50"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                  <CalendarRange className="size-5" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-foreground">Plan a Service</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Compare portfolios, packages &amp; quotations.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Start planning{" "}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div
              className="absolute -inset-4 -z-10 rounded-[2rem] bg-brand-lavender/30 blur-3xl"
              aria-hidden
            />
            <img
              src={heroImg}
              alt="An electrician and a photographer — two of the many professionals on SkillConnect"
              className="aspect-[4/3] w-full rounded-[1.75rem] object-cover shadow-lifted"
              width={1280}
              height={960}
            />
            <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-card sm:left-8">
              <span className="grid size-10 place-items-center rounded-xl bg-success-soft text-success">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Separate verification checks</p>
                <p className="text-xs text-muted-foreground">Identity · Documents · Skill</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="container-page -mt-2 py-10">
        <form
          className="surface mx-auto flex max-w-4xl flex-col gap-2 p-2 shadow-card sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({
              to: "/explore",
              search: { q: q || undefined, area: loc || undefined },
            });
          }}
          role="search"
        >
          <label className="relative flex-1">
            <span className="sr-only">Service</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="What service do you need today?"
              className="h-12 border-0 pl-10 shadow-none focus-visible:ring-0"
            />
          </label>
          <label className="relative sm:w-56">
            <span className="sr-only">Location</span>
            <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              list="area-list"
              placeholder="Area, e.g. Kothrud"
              className="h-12 border-0 pl-10 shadow-none focus-visible:ring-0 sm:border-l sm:rounded-none"
            />
            <datalist id="area-list">
              {[
                "Kothrud",
                "Baner",
                "Viman Nagar",
                "Andheri West",
                "Indiranagar",
                "Saket",
                "Gachibowli",
              ].map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </label>
          <Button type="submit" variant="hero" size="xl">
            Search
          </Button>
        </form>
      </section>

      {/* Categories */}
      <section className="container-page py-10">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Popular categories</h2>
            <p className="mt-1 text-muted-foreground">
              Quick fixes and planned projects, all in one place.
            </p>
          </div>
          <Button asChild variant="ghost" className="text-primary">
            <Link to="/services">
              View All Categories <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {POPULAR.map((id) => {
            const c = required(CATEGORIES.find((x) => x.id === id));
            return (
              <Link
                key={id}
                to="/explore"
                search={{ category: id }}
                className="group flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 text-center shadow-soft transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"
              >
                <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <CategoryIcon icon={c.icon} className="size-6" />
                </span>
                <span className="text-sm font-semibold text-foreground">{c.name}</span>
                <span className="-mt-2 text-xs text-muted-foreground">
                  from {formatINR(c.startingFrom)}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-14">
        <div className="rounded-[2rem] bg-brand-deep px-6 py-12 text-on-brand sm:px-12">
          <h2 className="text-center text-2xl font-semibold sm:text-3xl">How SkillConnect works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              { icon: Search, t: "Search for a service", d: "Tell us what you need and where." },
              {
                icon: MessageSquare,
                t: "Connect with a professional",
                d: "Chat, call in-app and compare quotes.",
              },
              {
                icon: BadgeCheck,
                t: "Confirm the booking",
                d: "Agree on a transparent quotation.",
              },
              {
                icon: CreditCard,
                t: "Get it done & pay securely",
                d: "Track progress, review the invoice, pay in-app.",
              },
            ].map((s, i) => (
              <li key={s.t} className="relative rounded-2xl bg-on-brand/5 p-5">
                <span className="font-display text-sm font-semibold text-brand-lavender">
                  Step {i + 1}
                </span>
                <s.icon className="mt-3 size-6 text-brand-lavender" />
                <h3 className="mt-3 font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm text-on-brand-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Featured */}
      <section className="container-page py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Featured professionals</h2>
            <p className="mt-1 text-muted-foreground">
              Ratings come only from completed bookings.{" "}
              <SampleDataNote className="ml-1 align-middle" />
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/explore">Browse all</Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((m) => (
            <ProviderCard key={m.provider.id} provider={m.provider} rating={m.rating} />
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="container-page py-14">
        <h2 className="text-center text-2xl font-semibold sm:text-3xl">Why choose SkillConnect?</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Search,
              t: "Easy service discovery",
              d: "Filter by distance, budget, experience and availability.",
            },
            { icon: Zap, t: "Quick service requests", d: "Nearby online pros respond in minutes." },
            {
              icon: BadgeCheck,
              t: "Verified professional profiles",
              d: "Identity, documents and skills checked separately.",
            },
            {
              icon: FileText,
              t: "Transparent quotations",
              d: "Itemised quotes; extras need your approval.",
            },
            {
              icon: CreditCard,
              t: "Secure in-app payments",
              d: "Pay through SkillConnect, never off-platform.",
            },
            {
              icon: ThumbsUp,
              t: "Two-way feedback",
              d: "Customers and providers review each other.",
            },
            {
              icon: History,
              t: "Booking history",
              d: "Invoices, receipts and timelines in one place.",
            },
            {
              icon: Headphones,
              t: "Customer support",
              d: "Help with disputes, refunds and safety.",
            },
          ].map((f) => (
            <div key={f.t} className="surface p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{f.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Become provider */}
      <section className="container-page py-10">
        <div className="grid overflow-hidden rounded-[2rem] bg-gradient-brand text-on-brand shadow-lifted md:grid-cols-2">
          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-semibold leading-tight">
              Turn Your Skills Into Opportunities.
            </h2>
            <p className="mt-4 max-w-md text-on-brand-muted">
              Join SkillConnect, showcase your expertise, and connect with customers looking for
              your services.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="onBrand" size="xl">
                <Link to="/become-provider">Become a Provider</Link>
              </Button>
              <Button asChild variant="onBrandOutline" size="xl">
                <Link to="/how-it-works">How it works</Link>
              </Button>
            </div>
          </div>
          <img
            src={providerImg}
            alt="An interior designer working at her studio"
            className="h-64 w-full object-cover md:h-full"
            loading="lazy"
          />
        </div>
      </section>
    </PublicLayout>
  );
}

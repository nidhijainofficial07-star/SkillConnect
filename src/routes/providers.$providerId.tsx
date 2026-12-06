import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Briefcase,
  CalendarDays,
  Clock,
  Languages,
  MapPin,
  MessageSquare,
  Phone,
  Shield,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/layout/PublicLayout";
import {
  EmptyState,
  RatingStars,
  RatingSummary,
  SampleDataNote,
  SectionCard,
  UserAvatar,
  VerificationBadges,
} from "@/components/common/bits";
import { SaveButton } from "@/components/common/ProviderCard";
import { ReviewItem } from "@/components/reviews/ReviewItem";
import { useApp, useSession } from "@/context/app-store";
import { getCategory } from "@/data/categories";
import { formatClock, formatDate, formatINR } from "@/lib/format";
import { providerRating } from "@/lib/pricing";

export const Route = createFileRoute("/providers/$providerId")({
  head: () => ({
    meta: [
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Professional Profile — SkillConnect" },
      {
        name: "description",
        content:
          "Experience, portfolio, packages, pricing, availability and booking-based reviews.",
      },
      { property: "og:title", content: "Professional Profile — SkillConnect" },
      {
        property: "og:description",
        content: "View experience, portfolio, pricing and reviews, then request a service.",
      },
      { property: "og:type", content: "profile" },
    ],
  }),
  component: ProviderProfilePage,
});

function ProviderProfilePage() {
  const { providerId } = Route.useParams();
  const { state, hydrated, markViewed, getOrCreateConversation } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  const p = state.providers.find((x) => x.id === providerId);

  useEffect(() => {
    if (hydrated && user && p) markViewed(user.id, p.id);
  }, [hydrated, user, p, markViewed]);

  if (!p) {
    return (
      <PublicLayout>
        <div className="container-page py-20">
          <EmptyState
            title="Professional not found"
            description="This profile may have been removed."
            action={
              <Button asChild>
                <Link to="/explore">Explore professionals</Link>
              </Button>
            }
          />
        </div>
      </PublicLayout>
    );
  }
  const cat = getCategory(p.categoryId);
  const rating = providerRating(state.reviews, p.id);
  const reviews = state.reviews.filter(
    (r) => r.providerId === p.id && r.direction === "customer_to_provider" && !r.hidden,
  );
  const isOwn = user?.id === p.userId;

  const request = () => {
    if (p.offersQuickService)
      void navigate({ to: "/customer/quick-service", search: { provider: p.id } });
    else void navigate({ to: "/customer/plan-service", search: { provider: p.id } });
  };
  const contact = (call = false) => {
    if (!user) {
      toast("Log in to contact professionals", {
        description: "Messages and calls stay inside SkillConnect.",
      });
      void navigate({ to: "/login", search: { redirect: `/providers/${p.id}` } });
      return;
    }
    const conv = getOrCreateConversation(user.id, p.id);
    void navigate({ to: "/customer/messages", search: { c: conv, call: call ? 1 : undefined } });
  };

  return (
    <PublicLayout>
      <section className="bg-gradient-soft">
        <div className="container-page py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            <UserAvatar
              name={p.name}
              src={p.avatar}
              size="xl"
              online={p.offersQuickService ? p.online : undefined}
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-semibold">{p.name}</h1>
                <SaveButton providerId={p.id} />
              </div>
              <p className="text-lg text-muted-foreground">
                {p.title} · {cat?.name}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
                <RatingSummary average={rating.average} count={rating.count} />
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-4" /> {p.area}, {p.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="size-4" /> {p.experienceYears} years
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-4" /> Responds in ~{p.responseTimeMins} min
                </span>
                {p.offersQuickService && (
                  <span
                    className={
                      p.online
                        ? "inline-flex items-center gap-1 font-medium text-success"
                        : "inline-flex items-center gap-1"
                    }
                  >
                    <Zap className="size-4" />{" "}
                    {p.online ? "Available for Quick Service now" : "Offline for Quick Service"}
                  </span>
                )}
              </div>
              <div className="mt-3">
                <VerificationBadges verification={p.verification} />
              </div>
            </div>
            {!isOwn && (
              <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
                <Button variant="hero" size="lg" onClick={request}>
                  Request Service
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => contact(false)}>
                    <MessageSquare /> Message
                  </Button>
                  <Button variant="outline" className="flex-1" onClick={() => contact(true)}>
                    <Phone /> In-app call
                  </Button>
                </div>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Shield className="size-3.5" /> Phone numbers stay private
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container-page grid gap-6 py-10 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <SectionCard title="About">
            <p className="leading-relaxed text-foreground">
              {p.about || "This professional hasn't added a description yet."}
            </p>
            {p.qualifications.length > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                <b className="text-foreground">Qualifications:</b> {p.qualifications.join(" · ")}
              </p>
            )}
            {p.previousWork && (
              <p className="mt-1 text-sm text-muted-foreground">
                <b className="text-foreground">Previous work:</b> {p.previousWork}
              </p>
            )}
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <Languages className="size-4" /> {p.languages.join(", ")}
            </p>
          </SectionCard>

          <SectionCard title="Skills & services">
            <div className="flex flex-wrap gap-2">
              {[...p.subcategories, ...p.skills].map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                >
                  {s}
                </span>
              ))}
            </div>
            {p.services.length > 0 && (
              <ul className="mt-4 divide-y">
                {p.services.map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="font-medium">{s.name}</p>
                      <p className="text-sm text-muted-foreground">{s.description}</p>
                    </div>
                    <p className="whitespace-nowrap text-sm font-semibold">
                      {formatINR(s.price)}{" "}
                      <span className="font-normal text-muted-foreground">{s.unit}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          {p.portfolio.length > 0 && (
            <SectionCard title="Portfolio">
              <div className="grid gap-4 sm:grid-cols-2">
                {p.portfolio.map((w) => (
                  <figure key={w.id} className="overflow-hidden rounded-xl border">
                    <img
                      src={w.image}
                      alt={w.title}
                      className="aspect-[4/3] w-full object-cover"
                      loading="lazy"
                    />
                    <figcaption className="p-3">
                      <p className="font-medium">{w.title}</p>
                      <p className="text-sm text-muted-foreground">{w.description}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </SectionCard>
          )}

          {p.packages.length > 0 && (
            <SectionCard title="Packages">
              <div className="grid gap-4 sm:grid-cols-2">
                {p.packages.map((pk) => (
                  <div key={pk.id} className="rounded-xl border p-4">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-semibold">{pk.name}</h3>
                      <p className="font-display font-semibold text-primary">
                        {formatINR(pk.price)}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">{pk.description}</p>
                    <ul className="mt-3 space-y-1 text-sm">
                      {pk.includes.map((i) => (
                        <li key={i}>✓ {i}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard
            title="Trust & Feedback"
            action={<SampleDataNote>Sample reviews</SampleDataNote>}
          >
            {rating.count > 0 ? (
              <>
                <div className="mb-2 flex items-center gap-3">
                  <span className="font-display text-4xl font-semibold">
                    {rating.average.toFixed(1)}
                  </span>
                  <div>
                    <RatingStars value={rating.average} size="md" />
                    <p className="text-xs text-muted-foreground">
                      {rating.count} booking-based review{rating.count === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                {reviews.map((r) => (
                  <ReviewItem key={r.id} review={r} />
                ))}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                No reviews yet. Reviews appear only after completed bookings.
              </p>
            )}
          </SectionCard>
        </div>

        <aside className="space-y-6">
          <SectionCard title="Pricing">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Starting price</dt>
                <dd className="font-semibold">{formatINR(p.startingPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Estimated range</dt>
                <dd className="font-semibold">
                  {formatINR(p.priceRange[0])} – {formatINR(p.priceRange[1])}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Visiting / inspection</dt>
                <dd className="font-semibold">
                  {p.visitingCharge ? formatINR(p.visitingCharge) : "Free"}
                </dd>
              </div>
            </dl>
            {p.additionalCharges.length > 0 && (
              <ul className="mt-3 space-y-1 border-t pt-3 text-xs text-muted-foreground">
                {p.additionalCharges.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Final price is agreed through a quotation. Extra costs always need your approval.
            </p>
          </SectionCard>
          <SectionCard title="Service areas">
            <p className="text-sm">
              <b>Based in</b> {p.area}, {p.city}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Travels up to {p.maxRadiusKm} km</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.serviceAreas.map((a) => (
                <span key={a} className="rounded-md bg-muted px-2 py-0.5 text-xs">
                  {a}
                </span>
              ))}
            </div>
          </SectionCard>
          <SectionCard title="Availability">
            <div className="flex flex-wrap gap-1.5">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <span
                  key={d}
                  className={
                    p.workingDays.includes(d)
                      ? "rounded-md bg-success-soft px-2 py-1 text-xs font-medium text-success"
                      : "rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground line-through"
                  }
                >
                  {d}
                </span>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-sm">
              <Clock className="size-4 text-muted-foreground" /> {formatClock(p.workingHours.start)}{" "}
              – {formatClock(p.workingHours.end)}
            </p>
            {p.daysOff.length > 0 && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <CalendarDays className="size-4" /> Unavailable:{" "}
                {p.daysOff.map(formatDate).join(", ")}
              </p>
            )}
          </SectionCard>
        </aside>
      </div>
    </PublicLayout>
  );
}

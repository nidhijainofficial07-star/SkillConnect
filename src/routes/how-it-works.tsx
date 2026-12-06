import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarRange, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { InfoHero } from "@/components/public/InfoPage";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "How It Works — SkillConnect" },
      {
        name: "description",
        content:
          "How Quick Service and Planned Service bookings work on SkillConnect, from request to payment and feedback.",
      },
      { property: "og:title", content: "How It Works — SkillConnect" },
      { property: "og:description", content: "From request to payment and two-way feedback." },
    ],
  }),
  component: HowPage,
});

const QUICK = [
  "Select the service you need",
  "Describe the problem and add photos",
  "Choose the service location",
  "Set an approximate budget (optional)",
  "See nearby providers who are online",
  "Send a request and track the response",
  "Chat or call in-app",
  "Confirm the quotation",
  "Track progress live",
  "Review the final invoice",
  "Pay securely through SkillConnect",
  "Share feedback",
];
const PLANNED = [
  "Choose a service category",
  "Describe your requirement",
  "Pick the preferred date and location",
  "Set a budget range",
  "Explore professional profiles",
  "Compare portfolios, packages and reviews",
  "Contact professionals",
  "Request quotations",
  "Negotiate and receive revisions",
  "Confirm a provider",
  "Communicate and monitor progress",
  "Review the final invoice",
  "Pay through SkillConnect",
  "Share feedback",
];

function HowPage() {
  return (
    <PublicLayout>
      <InfoHero
        eyebrow="How it works"
        title="Two ways to get things done"
        intro="Quick Service for urgent jobs, Planned Service when you want to compare and book ahead."
      />
      <div className="container-page grid gap-6 py-12 lg:grid-cols-2">
        <section className="rounded-3xl bg-gradient-brand p-7 text-on-brand shadow-lifted">
          <Zap className="size-7 text-brand-lavender" />
          <h2 className="mt-3 text-2xl font-semibold">Quick Service</h2>
          <p className="text-on-brand-muted">Request → accept model, like booking a ride.</p>
          <ol className="mt-6 space-y-3">
            {QUICK.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-on-brand/15 text-xs font-semibold">
                  {i + 1}
                </span>
                <span className="text-sm">{s}</span>
              </li>
            ))}
          </ol>
          <Button asChild variant="onBrand" className="mt-7">
            <Link to="/customer/quick-service" search={{}}>
              Get Quick Service
            </Link>
          </Button>
        </section>
        <section className="rounded-3xl border-2 border-primary/20 bg-gradient-planned p-7">
          <CalendarRange className="size-7 text-primary" />
          <h2 className="mt-3 text-2xl font-semibold">Planned Service</h2>
          <p className="text-muted-foreground">Compare, negotiate and schedule in advance.</p>
          <ol className="mt-6 space-y-3">
            {PLANNED.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <span className="text-sm">{s}</span>
              </li>
            ))}
          </ol>
          <Button asChild className="mt-7">
            <Link to="/customer/plan-service" search={{}}>
              Plan a Service
            </Link>
          </Button>
        </section>
      </div>
    </PublicLayout>
  );
}

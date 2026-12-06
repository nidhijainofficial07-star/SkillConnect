import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, FileText, IndianRupee, MessageSquare, Smartphone, Star } from "lucide-react";
import providerImg from "@/assets/provider-cta.jpg";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { splitCommission } from "@/lib/pricing";
import { formatINR } from "@/lib/format";

export const Route = createFileRoute("/become-provider")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Become a Provider — SkillConnect" },
      {
        name: "description",
        content:
          "Showcase your skills, receive bookings, send quotations and get paid through SkillConnect.",
      },
      { property: "og:title", content: "Turn Your Skills Into Opportunities — SkillConnect" },
      {
        property: "og:description",
        content: "Join SkillConnect and connect with customers looking for your services.",
      },
    ],
  }),
  component: BecomeProvider,
});

function BecomeProvider() {
  const ex = splitCommission(10000);
  return (
    <PublicLayout>
      <section className="bg-gradient-brand text-on-brand">
        <div className="container-page grid items-center gap-10 py-14 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-semibold leading-tight">
              Turn Your Skills Into Opportunities.
            </h1>
            <p className="mt-4 max-w-md text-lg text-on-brand-muted">
              Join SkillConnect, showcase your expertise, and connect with customers looking for
              your services.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="onBrand" size="xl">
                <Link to="/signup" search={{ intent: "provider" }}>
                  Create provider account
                </Link>
              </Button>
              <Button asChild variant="onBrandOutline" size="xl">
                <Link to="/login" search={{ redirect: "/provider/onboarding" }}>
                  I already have an account
                </Link>
              </Button>
            </div>
          </div>
          <img
            src={providerImg}
            alt="Interior designer at work"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lifted"
          />
        </div>
      </section>
      <div className="container-page py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Smartphone,
              t: "Free professional profile",
              d: "Portfolio, packages, pricing and service areas.",
            },
            {
              icon: MessageSquare,
              t: "Direct customer requests",
              d: "Quick Service requests when online, planned inquiries anytime.",
            },
            {
              icon: FileText,
              t: "Quotations & invoices",
              d: "Send itemised quotes, revisions and digital invoices.",
            },
            {
              icon: IndianRupee,
              t: "Transparent payouts",
              d: "See gross value, commission and net earnings for every job.",
            },
            {
              icon: BadgeCheck,
              t: "Earn trust badges",
              d: "Identity, documents and skills are verified separately.",
            },
            {
              icon: Star,
              t: "Build your reputation",
              d: "Booking-based reviews and public responses.",
            },
          ].map((x) => (
            <div key={x.t} className="surface p-5">
              <x.icon className="size-6 text-primary" />
              <h2 className="mt-3 font-semibold">{x.t}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </div>
        <div className="surface mx-auto mt-12 max-w-xl p-6 text-center">
          <h2 className="text-lg font-semibold">Simple commission example</h2>
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <div className="rounded-xl bg-muted p-3">
              <p className="text-muted-foreground">Service amount</p>
              <p className="font-display text-lg font-semibold">{formatINR(ex.amount)}</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-muted-foreground">Commission (10%)</p>
              <p className="font-display text-lg font-semibold">{formatINR(ex.commission)}</p>
            </div>
            <div className="rounded-xl bg-success-soft p-3">
              <p className="text-success">You receive</p>
              <p className="font-display text-lg font-semibold text-success">
                {formatINR(ex.providerEarning)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Demonstration rate. No sign-up or listing fees.
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

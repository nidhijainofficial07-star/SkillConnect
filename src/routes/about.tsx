import { createFileRoute } from "@tanstack/react-router";
import { HandCoins, ShieldCheck, Users } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { InfoHero } from "@/components/public/InfoPage";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "About Us — SkillConnect" },
      {
        name: "description",
        content:
          "SkillConnect helps customers find trusted professionals and helps skilled people grow their service business.",
      },
      { property: "og:title", content: "About SkillConnect" },
      { property: "og:description", content: "Connecting Skills. Creating Opportunities." },
    ],
  }),
  component: () => (
    <PublicLayout>
      <InfoHero
        eyebrow="About us"
        title="Connecting Skills. Creating Opportunities."
        intro="SkillConnect was started in Pune to make hiring a professional as simple as booking a cab — and to give skilled people a fair, transparent way to grow."
      />
      <div className="container-page grid gap-5 py-12 md:grid-cols-3">
        {[
          {
            icon: Users,
            t: "For customers",
            d: "One place for urgent fixes and planned projects, with clear quotations and in-app support.",
          },
          {
            icon: HandCoins,
            t: "For professionals",
            d: "A free profile, direct bookings, digital invoices and transparent payouts after a simple commission.",
          },
          {
            icon: ShieldCheck,
            t: "Trust first",
            d: "Separate verification checks, booking-based reviews, private phone numbers and no hidden charges.",
          },
        ].map((x) => (
          <div key={x.t} className="surface p-6">
            <x.icon className="size-7 text-primary" />
            <h2 className="mt-4 text-lg font-semibold">{x.t}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{x.d}</p>
          </div>
        ))}
      </div>
    </PublicLayout>
  ),
});

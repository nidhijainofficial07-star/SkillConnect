import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { InfoHero } from "@/components/public/InfoPage";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Help and Support — SkillConnect" },
      {
        name: "description",
        content:
          "Answers to common questions about bookings, quotations, payments and verification.",
      },
      { property: "og:title", content: "Help and Support — SkillConnect" },
      {
        property: "og:description",
        content: "Answers about bookings, quotations, payments and verification.",
      },
    ],
  }),
  component: HelpPage,
});

const FAQ = [
  {
    q: "What's the difference between Quick Service and Planned Service?",
    a: "Quick Service sends an instant request to nearby online providers for urgent jobs. Planned Service lets you describe a requirement, compare several professionals and negotiate quotations before booking a date.",
  },
  {
    q: "Can the price change after I accept a quotation?",
    a: "Only with your approval. If extra work is needed, the provider sends an additional-cost request that you can approve or decline. Unapproved costs never reach your bill.",
  },
  {
    q: "How does payment work?",
    a: "You pay the final invoice inside SkillConnect using UPI, card or net banking. In this prototype payments are simulated — no money moves.",
  },
  {
    q: "What do the verification badges mean?",
    a: "Identity Checked, Documents Reviewed and Skill Assessed are separate checks. A provider shows only the checks that have been approved.",
  },
  {
    q: "Can I use one account as both customer and provider?",
    a: "Yes. Use the Switch Mode option in the dashboard. Setting up Provider Mode doesn't change your customer bookings.",
  },
  {
    q: "How do I try the demo?",
    a: "Use the demo accounts on the login page (password demo1234), or sign up with any email.",
  },
];

function HelpPage() {
  return (
    <PublicLayout>
      <InfoHero eyebrow="Help and support" title="How can we help?" />
      <div className="container-page max-w-3xl py-12">
        <Accordion type="single" collapsible className="surface px-5">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`f${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-8 text-center">
          <p className="text-muted-foreground">Still need help?</p>
          <Button asChild className="mt-3">
            <Link to="/contact">Contact support</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}

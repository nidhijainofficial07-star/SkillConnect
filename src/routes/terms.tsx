import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/public/InfoPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Terms and Conditions — SkillConnect" },
      {
        name: "description",
        content: "Terms for customers and service providers using SkillConnect.",
      },
      { property: "og:title", content: "Terms and Conditions — SkillConnect" },
      {
        property: "og:description",
        content: "Terms for customers and service providers using SkillConnect.",
      },
    ],
  }),
  component: () => (
    <LegalPage
      title="Terms and Conditions"
      updated="20 November 2026"
      sections={[
        {
          h: "The platform",
          p: "SkillConnect is a marketplace that connects customers with independent service professionals. Providers are not employees of SkillConnect.",
        },
        {
          h: "Accounts and modes",
          p: "One account can be used in Customer Mode and Provider Mode. You are responsible for the accuracy of your profile and for keeping your password secure.",
        },
        {
          h: "Quotations and pricing",
          p: "Bookings are confirmed against an accepted quotation. Providers must request approval for any additional cost; unapproved charges can never be added to the final bill.",
        },
        {
          h: "Payments",
          p: "Customers pay through SkillConnect. A platform commission (currently 10% for demonstration) is deducted from the provider's earnings, never added to the customer's bill without disclosure.",
        },
        {
          h: "Off-platform dealings",
          p: "To keep both sides protected, communication and payment must happen through SkillConnect. Personal phone numbers are not shared.",
        },
        {
          h: "Reviews",
          p: "Only participants of a completed booking can review each other, once per booking. Reviews that are abusive or misleading may be moderated.",
        },
      ]}
    />
  ),
});

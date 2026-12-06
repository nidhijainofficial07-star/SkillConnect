import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/public/InfoPage";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Cancellation and Refund Policy — SkillConnect" },
      {
        name: "description",
        content: "Cancellation windows and refund rules for SkillConnect bookings.",
      },
      { property: "og:title", content: "Cancellation and Refund Policy — SkillConnect" },
      {
        property: "og:description",
        content: "Cancellation windows and refund rules for SkillConnect bookings.",
      },
    ],
  }),
  component: () => (
    <LegalPage
      title="Cancellation and Refund Policy"
      updated="20 November 2026"
      sections={[
        {
          h: "Pending requests",
          p: "You can cancel any request free of charge until the provider confirms the booking.",
        },
        {
          h: "Quick Service",
          p: "After the provider is on the way, a visiting charge shown in the quotation may apply.",
        },
        {
          h: "Planned Service",
          p: "Cancellations more than 72 hours before the booking date are fully refundable unless the quotation states otherwise.",
        },
        {
          h: "Disputes",
          p: "If work isn't completed as agreed, report an issue from the booking page before confirming completion. Our support team reviews evidence from both sides.",
        },
        {
          h: "Refund timelines",
          p: "Approved refunds return to the original payment method within 5–7 working days.",
        },
      ]}
    />
  ),
});

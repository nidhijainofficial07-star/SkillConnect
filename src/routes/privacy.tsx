import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/public/InfoPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Privacy Policy — SkillConnect" },
      {
        name: "description",
        content: "How SkillConnect protects customer and provider information.",
      },
      { property: "og:title", content: "Privacy Policy — SkillConnect" },
      {
        property: "og:description",
        content: "How SkillConnect protects customer and provider information.",
      },
    ],
  }),
  component: () => (
    <LegalPage
      title="Privacy Policy"
      updated="20 November 2026"
      sections={[
        {
          h: "What we collect",
          p: "Name, email, mobile number, saved addresses, booking details, messages, photos you upload and payment records.",
        },
        {
          h: "Phone numbers stay private",
          p: "Calls and chats run inside SkillConnect. Neither side sees the other's personal phone number.",
        },
        {
          h: "Addresses",
          p: "A provider sees the full service address only for bookings they have accepted. Public profiles never show customer addresses or spending.",
        },
        {
          h: "Service photos",
          p: "Before, during and after photos are linked to the booking and visible only to its customer, provider and support staff.",
        },
        {
          h: "Your choices",
          p: "You can edit your information, change notification preferences and deactivate your account from Settings.",
        },
      ]}
    />
  ),
});

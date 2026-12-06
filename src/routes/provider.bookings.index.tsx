import { createFileRoute } from "@tanstack/react-router";
import { ProviderBookings } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/bookings/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Bookings — SkillConnect Provider" },
      { name: "description", content: "Manage your bookings on SkillConnect." },
      { property: "og:title", content: "Bookings — SkillConnect Provider" },
      { property: "og:description", content: "Manage your bookings on SkillConnect." },
    ],
  }),
  component: () => <ProviderBookings />,
});

import { createFileRoute } from "@tanstack/react-router";
import { ProviderBookings } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/quotations")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Quotations — SkillConnect Provider" },
      { name: "description", content: "Manage your quotations on SkillConnect." },
      { property: "og:title", content: "Quotations — SkillConnect Provider" },
      { property: "og:description", content: "Manage your quotations on SkillConnect." },
    ],
  }),
  component: () => <ProviderBookings quotes />,
});

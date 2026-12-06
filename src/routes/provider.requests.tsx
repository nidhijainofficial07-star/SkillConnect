import { createFileRoute } from "@tanstack/react-router";
import { ProviderBookings } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/requests")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Requests — SkillConnect Provider" },
      { name: "description", content: "Manage your requests on SkillConnect." },
      { property: "og:title", content: "Requests — SkillConnect Provider" },
      { property: "og:description", content: "Manage your requests on SkillConnect." },
    ],
  }),
  component: () => <ProviderBookings requests />,
});

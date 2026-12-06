import { createFileRoute } from "@tanstack/react-router";
import { ProviderAvailability } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/availability")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Availability — SkillConnect Provider" },
      { name: "description", content: "Manage your availability on SkillConnect." },
      { property: "og:title", content: "Availability — SkillConnect Provider" },
      { property: "og:description", content: "Manage your availability on SkillConnect." },
    ],
  }),
  component: () => <ProviderAvailability />,
});

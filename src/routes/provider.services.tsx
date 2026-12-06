import { createFileRoute } from "@tanstack/react-router";
import { ProviderServices } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/services")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Services — SkillConnect Provider" },
      { name: "description", content: "Manage your services on SkillConnect." },
      { property: "og:title", content: "Services — SkillConnect Provider" },
      { property: "og:description", content: "Manage your services on SkillConnect." },
    ],
  }),
  component: () => <ProviderServices />,
});

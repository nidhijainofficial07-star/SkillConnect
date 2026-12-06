import { createFileRoute } from "@tanstack/react-router";
import { ProviderEarnings } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/earnings")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Earnings — SkillConnect Provider" },
      { name: "description", content: "Manage your earnings on SkillConnect." },
      { property: "og:title", content: "Earnings — SkillConnect Provider" },
      { property: "og:description", content: "Manage your earnings on SkillConnect." },
    ],
  }),
  component: () => <ProviderEarnings />,
});

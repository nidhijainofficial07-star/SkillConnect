import { createFileRoute } from "@tanstack/react-router";
import { ProviderPortfolio } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/portfolio")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Portfolio — SkillConnect Provider" },
      { name: "description", content: "Manage your portfolio on SkillConnect." },
      { property: "og:title", content: "Portfolio — SkillConnect Provider" },
      { property: "og:description", content: "Manage your portfolio on SkillConnect." },
    ],
  }),
  component: () => <ProviderPortfolio />,
});

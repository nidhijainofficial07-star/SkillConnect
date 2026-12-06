import { createFileRoute } from "@tanstack/react-router";
import { ProviderDashboard } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Dashboard — SkillConnect Provider" },
      { name: "description", content: "Manage your dashboard on SkillConnect." },
      { property: "og:title", content: "Dashboard — SkillConnect Provider" },
      { property: "og:description", content: "Manage your dashboard on SkillConnect." },
    ],
  }),
  component: () => <ProviderDashboard />,
});

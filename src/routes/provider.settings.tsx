import { createFileRoute } from "@tanstack/react-router";
import { SettingsPanel } from "@/components/account/SettingsPanel";

export const Route = createFileRoute("/provider/settings")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Settings — SkillConnect" },
      { name: "description", content: "Account settings." },
      { property: "og:title", content: "Settings — SkillConnect" },
      { property: "og:description", content: "Account settings." },
    ],
  }),
  component: () => <SettingsPanel role="provider" />,
});

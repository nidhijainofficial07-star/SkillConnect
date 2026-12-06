import { createFileRoute } from "@tanstack/react-router";
import { NotificationCenter } from "@/components/account/NotificationCenter";

export const Route = createFileRoute("/provider/notifications")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Notifications — SkillConnect" },
      { name: "description", content: "Your notifications." },
      { property: "og:title", content: "Notifications — SkillConnect" },
      { property: "og:description", content: "Your notifications." },
    ],
  }),
  component: () => <NotificationCenter audience="provider" />,
});

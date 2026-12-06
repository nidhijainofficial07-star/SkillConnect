import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/account/ProfilePage";
export const Route = createFileRoute("/provider/profile")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Provider Profile — SkillConnect" },
      { name: "description", content: "Your profile on SkillConnect." },
      { property: "og:title", content: "Provider Profile — SkillConnect" },
      { property: "og:description", content: "Your profile on SkillConnect." },
    ],
  }),
  component: () => <ProfilePage role="provider" />,
});

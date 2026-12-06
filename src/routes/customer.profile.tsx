import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/account/ProfilePage";
export const Route = createFileRoute("/customer/profile")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Customer Profile — SkillConnect" },
      { name: "description", content: "Your profile on SkillConnect." },
      { property: "og:title", content: "Customer Profile — SkillConnect" },
      { property: "og:description", content: "Your profile on SkillConnect." },
    ],
  }),
  component: () => <ProfilePage role="customer" />,
});

import { createFileRoute } from "@tanstack/react-router";
import { AdminUsers } from "@/components/admin/AdminPages";
export const Route = createFileRoute("/admin/users")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Admin Users — SkillConnect" },
      { name: "description", content: "SkillConnect administration: users." },
      { property: "og:title", content: "Admin Users — SkillConnect" },
      { property: "og:description", content: "SkillConnect administration: users." },
    ],
  }),
  component: () => <AdminUsers />,
});

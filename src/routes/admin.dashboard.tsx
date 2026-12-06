import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/admin/AdminPages";
export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Admin Dashboard — SkillConnect" },
      { name: "description", content: "SkillConnect administration: dashboard." },
      { property: "og:title", content: "Admin Dashboard — SkillConnect" },
      { property: "og:description", content: "SkillConnect administration: dashboard." },
    ],
  }),
  component: () => <AdminDashboard />,
});

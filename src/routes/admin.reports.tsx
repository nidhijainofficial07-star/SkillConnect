import { createFileRoute } from "@tanstack/react-router";
import { AdminReports } from "@/components/admin/AdminPages";
export const Route = createFileRoute("/admin/reports")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Admin Reports — SkillConnect" },
      { name: "description", content: "SkillConnect administration: reports." },
      { property: "og:title", content: "Admin Reports — SkillConnect" },
      { property: "og:description", content: "SkillConnect administration: reports." },
    ],
  }),
  component: () => <AdminReports />,
});

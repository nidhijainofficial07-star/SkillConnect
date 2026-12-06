import { createFileRoute } from "@tanstack/react-router";
import { AdminProviders } from "@/components/admin/AdminPages";
export const Route = createFileRoute("/admin/providers")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Admin Providers — SkillConnect" },
      { name: "description", content: "SkillConnect administration: providers." },
      { property: "og:title", content: "Admin Providers — SkillConnect" },
      { property: "og:description", content: "SkillConnect administration: providers." },
    ],
  }),
  component: () => <AdminProviders />,
});

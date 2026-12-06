import { createFileRoute } from "@tanstack/react-router";
import { AdminTransactions } from "@/components/admin/AdminPages";
export const Route = createFileRoute("/admin/transactions")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Admin Transactions — SkillConnect" },
      { name: "description", content: "SkillConnect administration: transactions." },
      { property: "og:title", content: "Admin Transactions — SkillConnect" },
      { property: "og:description", content: "SkillConnect administration: transactions." },
    ],
  }),
  component: () => <AdminTransactions />,
});

import { createFileRoute } from "@tanstack/react-router";
import { ProviderInvoices } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/invoices")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Invoices — SkillConnect Provider" },
      { name: "description", content: "Manage your invoices on SkillConnect." },
      { property: "og:title", content: "Invoices — SkillConnect Provider" },
      { property: "og:description", content: "Manage your invoices on SkillConnect." },
    ],
  }),
  component: () => <ProviderInvoices />,
});


import { createFileRoute } from "@tanstack/react-router";
import { AdminVerifications } from "@/components/admin/AdminVerifications";

export const Route = createFileRoute("/admin/verifications")({
  head: () => ({
    meta: [
      { title: "Admin Verifications — SkillConnect" },
      {
        name: "description",
        content: "Review SkillConnect provider verification documents.",
      },
    ],
  }),
  component: AdminVerifications,
});

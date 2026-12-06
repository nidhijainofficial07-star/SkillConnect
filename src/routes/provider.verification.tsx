import { createFileRoute } from "@tanstack/react-router";
import { ProviderVerification } from "@/components/provider/ProviderPages";
export const Route = createFileRoute("/provider/verification")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Verification — SkillConnect Provider" },
      { name: "description", content: "Manage your verification on SkillConnect." },
      { property: "og:title", content: "Verification — SkillConnect Provider" },
      { property: "og:description", content: "Manage your verification on SkillConnect." },
    ],
  }),
  component: () => <ProviderVerification />,
});

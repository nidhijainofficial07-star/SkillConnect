import { createFileRoute } from "@tanstack/react-router";
import { ReviewsPage } from "@/components/reviews/ReviewsPage";
export const Route = createFileRoute("/provider/reviews")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Provider Reviews — SkillConnect" },
      { name: "description", content: "Your reviews on SkillConnect." },
      { property: "og:title", content: "Provider Reviews — SkillConnect" },
      { property: "og:description", content: "Your reviews on SkillConnect." },
    ],
  }),
  component: () => <ReviewsPage role="provider" />,
});

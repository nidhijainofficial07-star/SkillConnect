import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { PageHeader } from "@/components/common/bits";
import { ExploreProviders } from "@/components/explore/ExploreProviders";

export const Route = createFileRoute("/customer/explore")({
  validateSearch: z.object({
    q: z.string().optional(),
    category: z.string().optional(),
    area: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Explore Services — SkillConnect" },
      { name: "description", content: "Search and compare professionals near your address." },
      { property: "og:title", content: "Explore Services — SkillConnect" },
      {
        property: "og:description",
        content: "Search and compare professionals near your address.",
      },
    ],
  }),
  component: () => {
    const search = Route.useSearch();
    return (
      <div>
        <PageHeader
          title="Explore services"
          description="Distances are calculated from the service address you select."
        />
        <ExploreProviders initial={search} />
      </div>
    );
  },
});

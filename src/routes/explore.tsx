import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { ExploreProviders } from "@/components/explore/ExploreProviders";

export const Route = createFileRoute("/explore")({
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
      {
        name: "description",
        content:
          "Search and compare electricians, plumbers, photographers, planners and more near your address.",
      },
      { property: "og:title", content: "Explore Services — SkillConnect" },
      {
        property: "og:description",
        content: "Search, filter and compare trusted professionals near you.",
      },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const search = Route.useSearch();
  return (
    <PublicLayout>
      <section className="bg-gradient-soft">
        <div className="container-page py-10">
          <h1 className="text-3xl font-semibold sm:text-4xl">Explore professionals</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Filter by distance from your service address, budget, experience and availability.
          </p>
        </div>
      </section>
      <div className="container-page py-8">
        <ExploreProviders initial={search} />
      </div>
    </PublicLayout>
  );
}

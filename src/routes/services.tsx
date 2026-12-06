import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarRange, Zap } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { InfoHero } from "@/components/public/InfoPage";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { CATEGORIES } from "@/data/categories";
import { formatINR } from "@/lib/format";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "All Service Categories — SkillConnect" },
      {
        name: "description",
        content:
          "Browse every service on SkillConnect — quick home repairs and planned services like photography, events and interiors.",
      },
      { property: "og:title", content: "All Service Categories — SkillConnect" },
      {
        property: "og:description",
        content: "Quick repairs and planned services, all in one marketplace.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const groups = [
    {
      title: "Quick Service",
      icon: Zap,
      desc: "On-demand help, usually within the hour.",
      list: CATEGORIES.filter((c) => c.mode !== "planned"),
    },
    {
      title: "Planned Service",
      icon: CalendarRange,
      desc: "Compare portfolios and quotations, book ahead.",
      list: CATEGORIES.filter((c) => c.mode !== "quick"),
    },
  ];
  return (
    <PublicLayout>
      <InfoHero
        eyebrow="Categories"
        title="Every skill you need, in one place"
        intro="Pick a category to see professionals near your address."
      />
      <div className="container-page space-y-12 py-12">
        {groups.map((g) => (
          <section key={g.title}>
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                <g.icon className="size-5" />
              </span>
              <div>
                <h2 className="text-xl font-semibold">{g.title}</h2>
                <p className="text-sm text-muted-foreground">{g.desc}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.list.map((c) => (
                <Link
                  key={c.id}
                  to="/explore"
                  search={{ category: c.id }}
                  className="surface surface-interactive flex gap-4 p-5"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <CategoryIcon icon={c.icon} className="size-6" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{c.name}</h3>
                    <p className="text-sm text-muted-foreground">{c.description}</p>
                    <p className="mt-2 text-xs font-medium text-primary">
                      From {formatINR(c.startingFrom)} · {c.subcategories.slice(0, 3).join(", ")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </PublicLayout>
  );
}

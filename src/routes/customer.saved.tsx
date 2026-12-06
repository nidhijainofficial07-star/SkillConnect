import { required } from "@/lib/invariant";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/common/bits";
import { ProviderCard } from "@/components/common/ProviderCard";
import { useApp, useSession } from "@/context/app-store";
import { providerRating } from "@/lib/pricing";

export const Route = createFileRoute("/customer/saved")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Saved Professionals — SkillConnect" },
      { name: "description", content: "Professionals you've saved." },
    ],
  }),
  component: Saved,
});

function Saved() {
  const { state } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  const list = (state.saved[required(user).id] ?? [])
    .map((id) => state.providers.find((p) => p.id === id))
    .filter((p) => !!p);
  return (
    <div>
      <PageHeader
        title="Saved professionals"
        description="Shortlist people to compare or book later."
      />
      {list.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved professionals yet"
          description="Tap the heart icon on any professional to save them here."
          action={
            <Button asChild>
              <Link to="/customer/explore">Explore services</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((p) => (
            <ProviderCard
              key={p.id}
              provider={p}
              rating={providerRating(state.reviews, p.id)}
              onRequest={() =>
                navigate(
                  p.offersQuickService
                    ? { to: "/customer/quick-service", search: { provider: p.id } }
                    : { to: "/customer/plan-service", search: { provider: p.id } },
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

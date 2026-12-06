
import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Briefcase, Search } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { AuthShell } from "@/components/auth/AuthShell";
import { useApp, useSession } from "@/context/app-store";
import { LoadingState } from "@/components/common/bits";

export const Route = createFileRoute("/get-started")({
  validateSearch: z.object({
    intent: z.enum(["provider", "customer"]).optional(),
  }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "What would you like to do? — SkillConnect" },
      {
        name: "description",
        content: "Choose how you'd like to start on SkillConnect.",
      },
      { property: "og:title", content: "Get started — SkillConnect" },
      {
        property: "og:description",
        content: "Hire a professional or provide a service.",
      },
    ],
  }),
  component: RoleSelect,
});

function RoleSelect() {
  const { chooseInitialMode } = useApp();
  const { user, hydrated } = useSession();
  const navigate = useNavigate();
  const { intent } = Route.useSearch();

  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (hydrated && !user) {
      void navigate({ to: "/signup" });
    }
  }, [hydrated, user, navigate]);

  if (!hydrated || !user) {
    return <LoadingState className="min-h-screen" />;
  }

  const pick = async (mode: "customer" | "provider") => {
    if (busy) return;

    setBusy(true);

    try {
      await chooseInitialMode(mode);

      await navigate({
        to:
          mode === "provider"
            ? "/provider/onboarding"
            : "/customer/dashboard",
      });
    } catch (error) {
      console.error("Role selection failed:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save your selection. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const cards = [
    {
      mode: "customer" as const,
      icon: Search,
      t: "Hire a Professional",
      d: "Find and book skilled service providers.",
    },
    {
      mode: "provider" as const,
      icon: Briefcase,
      t: "Provide a Service",
      d: "Showcase your skills and receive customer bookings.",
    },
  ];

  return (
    <AuthShell
      title="What would you like to do on SkillConnect?"
      subtitle="You can switch modes anytime — one account works for both."
    >
      <div className="grid gap-4">
        {cards.map((c) => (
          <button
            key={c.mode}
            type="button"
            disabled={busy}
            onClick={() => void pick(c.mode)}
            className={`group flex items-center gap-4 rounded-2xl border-2 bg-card p-5 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-card disabled:cursor-not-allowed disabled:opacity-60 ${
              intent === c.mode ? "border-primary" : "border-border"
            }`}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground">
              <c.icon className="size-6" />
            </span>

            <span className="flex-1">
              <span className="block text-lg font-semibold">
                {busy ? "Saving your selection..." : c.t}
              </span>
              <span className="text-sm text-muted-foreground">
                {c.d}
              </span>
            </span>

            <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" />
          </button>
        ))}
      </div>
    </AuthShell>
  );
}

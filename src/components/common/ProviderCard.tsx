import { Link } from "@tanstack/react-router";
import { Briefcase, Heart, MapPin, Navigation, Zap } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useApp, useSession } from "@/context/app-store";
import { getCategory } from "@/data/categories";
import { formatINR } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { Provider } from "@/lib/types";
import { RatingSummary, UserAvatar, VerificationBadges } from "./bits";

export function SaveButton({ providerId, className }: { providerId: string; className?: string }) {
  const { state, toggleSaved } = useApp();
  const { user } = useSession();
  const saved = user ? (state.saved[user.id] ?? []).includes(providerId) : false;
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved professionals" : "Save professional"}
      onClick={(e) => {
        e.preventDefault();
        if (!user) {
          toast("Log in to save professionals", { description: "Saved professionals are kept in your account." });
          return;
        }
        const now = toggleSaved(user.id, providerId);
        toast.success(now ? "Saved to your professionals" : "Removed from saved");
      }}
      className={cn("grid size-9 place-items-center rounded-full border bg-card transition-colors hover:border-primary/40 hover:bg-secondary", className)}
    >
      <Heart className={cn("size-4", saved ? "fill-destructive text-destructive" : "text-muted-foreground")} />
    </button>
  );
}

export function ProviderCard({
  provider,
  rating,
  distance,
  onRequest,
  requestLabel = "Request Service",
  profileBase = "public",
  className,
  footer,
}: {
  provider: Provider;
  rating: { average: number; count: number };
  distance?: number | null | undefined;
  onRequest?: (() => void) | undefined;
  requestLabel?: string;
  profileBase?: "public";
  className?: string;
  footer?: React.ReactNode;
}) {
  const cat = getCategory(provider.categoryId);
  void profileBase;
  return (
    <article className={cn("surface surface-interactive flex flex-col p-5", className)}>
      <div className="flex items-start gap-3">
        <UserAvatar name={provider.name} src={provider.avatar} size="lg" online={provider.offersQuickService ? provider.online : undefined} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-foreground">{provider.name}</h3>
          <p className="truncate text-sm text-muted-foreground">{provider.title}</p>
          <div className="mt-1">
            <RatingSummary average={rating.average} count={rating.count} />
          </div>
        </div>
        <SaveButton providerId={provider.id} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{provider.area}, {provider.city}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Briefcase className="size-3.5 shrink-0" />
          {provider.experienceYears} yrs exp.
        </div>
        {distance !== undefined && distance !== null && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Navigation className="size-3.5 shrink-0" />
            {formatDistance(distance)} away
          </div>
        )}
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground">{cat?.name}</span>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <VerificationBadges verification={provider.verification} compact />
        {provider.offersQuickService && (
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", provider.online ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}>
            <Zap className="size-3" /> {provider.online ? "Available now" : "Offline"}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-end justify-between border-t pt-4">
        <div>
          <p className="text-xs text-muted-foreground">Starting from</p>
          <p className="font-display text-lg font-semibold text-foreground">{formatINR(provider.startingPrice)}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/providers/$providerId" params={{ providerId: provider.id }}>View Profile</Link>
          </Button>
          {onRequest && (
            <Button size="sm" onClick={onRequest}>
              {requestLabel}
            </Button>
          )}
        </div>
      </div>
      {footer}
    </article>
  );
}

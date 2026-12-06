import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, SectionCard } from "@/components/common/bits";
import { ReviewItem } from "./ReviewItem";
import { useApp, useSession } from "@/context/app-store";
import { canReview } from "@/lib/pricing";
export function ReviewsPage({ role }: { role: "customer" | "provider" }) {
  const { state } = useApp();
  const { user, provider } = useSession();
  if (!user) return null;
  const direction = role === "customer" ? "customer_to_provider" : "provider_to_customer";
  const relevant = state.reviews.filter((r) =>
    role === "customer" ? r.customerId === user.id : r.providerId === provider?.id,
  );
  const pending = state.bookings.filter((b) => {
    const p = state.providers.find((p) => p.id === b.providerId);
    return p && canReview(b, state.reviews, direction, user.id, p.userId);
  });
  return (
    <div className="space-y-6">
      <PageHeader
        title="Trust & Feedback"
        description="Feedback is optional, booking-based and limited to one review per party per completed booking."
      />
      <SectionCard title="Bookings awaiting your feedback">
        {pending.length ? (
          pending.map((b) => (
            <div key={b.id} className="flex justify-between gap-3 border-b py-3">
              <p>{b.title}</p>
              <Button asChild variant="outline" size="sm">
                <Link
                  to={
                    role === "customer"
                      ? "/customer/bookings/$bookingId"
                      : "/provider/bookings/$bookingId"
                  }
                  params={{ bookingId: b.id }}
                >
                  Write review
                </Link>
              </Button>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">You're all caught up.</p>
        )}
      </SectionCard>
      <SectionCard title="Feedback history">
        {relevant.length ? (
          relevant.map((r) => <ReviewItem key={r.id} review={r} canRespond={role === "provider"} />)
        ) : (
          <EmptyState title="No reviews yet" />
        )}
      </SectionCard>
    </div>
  );
}

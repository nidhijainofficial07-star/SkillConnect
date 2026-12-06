import { required } from "@/lib/invariant";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/bits";
import { BookingsList } from "@/components/booking/BookingsList";
import { useApp, useSession } from "@/context/app-store";

export const Route = createFileRoute("/customer/bookings/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "My Bookings — SkillConnect" },
      { name: "description", content: "All your service requests and bookings." },
      { property: "og:title", content: "My Bookings — SkillConnect" },
      { property: "og:description", content: "All your service requests and bookings." },
    ],
  }),
  component: () => {
    const { state } = useApp();
    const { user } = useSession();
    return (
      <div>
        <PageHeader
          title="My bookings"
          description="Track requests, quotations, progress, invoices and payments."
          actions={
            <>
              <Button asChild variant="outline">
                <Link to="/customer/plan-service" search={{}}>
                  Plan a Service
                </Link>
              </Button>
              <Button asChild variant="hero">
                <Link to="/customer/quick-service" search={{}}>
                  Quick Service
                </Link>
              </Button>
            </>
          }
        />
        <BookingsList
          bookings={state.bookings.filter((b) => b.customerId === required(user).id)}
          role="customer"
          emptyAction={
            <Button asChild>
              <Link to="/customer/explore">Find a professional</Link>
            </Button>
          }
        />
      </div>
    );
  },
});

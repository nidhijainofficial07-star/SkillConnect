import { createFileRoute } from "@tanstack/react-router";
import { BookingDetail } from "@/components/booking/BookingDetail";

export const Route = createFileRoute("/provider/bookings/$bookingId")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Booking Details — SkillConnect" },
      {
        name: "description",
        content: "Quotations, progress, invoice and payment for this booking.",
      },
      { property: "og:title", content: "Booking Details — SkillConnect" },
      {
        property: "og:description",
        content: "Quotations, progress, invoice and payment for this booking.",
      },
    ],
  }),
  component: () => {
    const { bookingId } = Route.useParams();
    return <BookingDetail bookingId={bookingId} role="provider" />;
  },
});

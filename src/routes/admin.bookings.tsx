import { createFileRoute } from "@tanstack/react-router";
import { AdminBookings } from "@/components/admin/AdminPages";
export const Route = createFileRoute("/admin/bookings")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Admin Bookings — SkillConnect" },
      { name: "description", content: "SkillConnect administration: bookings." },
      { property: "og:title", content: "Admin Bookings — SkillConnect" },
      { property: "og:description", content: "SkillConnect administration: bookings." },
    ],
  }),
  component: () => <AdminBookings />,
});

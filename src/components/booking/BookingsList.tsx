import { useMemo, useState } from "react";
import { CalendarX, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/common/bits";
import type { Booking, BookingStatus } from "@/lib/types";
import { BookingCard } from "./BookingCard";

const GROUPS: Record<string, BookingStatus[]> = {
  active: ["request_sent", "pending", "provider_responded", "quotation_received", "accepted", "confirmed", "in_progress"],
  completed: ["completed"],
  closed: ["cancelled", "rejected"],
};

export function BookingsList({ bookings, role, emptyAction }: { bookings: Booking[]; role: "customer" | "provider"; emptyAction?: React.ReactNode }) {
  const [tab, setTab] = useState("active");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return bookings
      .filter((b) => tab === "all" || GROUPS[tab]?.includes(b.status))
      .filter((b) => !ql || `${b.title} ${b.id} ${b.address.area}`.toLowerCase().includes(ql))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [bookings, tab, q]);
  const count = (k: string) => bookings.filter((b) => GROUPS[k]?.includes(b.status)).length;
  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="active">Active ({count("active")})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({count("completed")})</TabsTrigger>
            <TabsTrigger value="closed">Cancelled ({count("closed")})</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bookings" className="pl-9" aria-label="Search bookings" />
        </div>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={CalendarX} title="No bookings here" description="Bookings matching this view will appear here." action={emptyAction} />
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">{list.map((b) => <BookingCard key={b.id} booking={b} role={role} />)}</div>
      )}
    </div>
  );
}

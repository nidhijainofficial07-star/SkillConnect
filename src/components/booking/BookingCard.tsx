import { Link } from "@tanstack/react-router";
import { CalendarDays, CalendarRange, MapPin, Zap } from "lucide-react";
import { BookingStatusBadge, UserAvatar } from "@/components/common/bits";
import { useLookup } from "@/context/app-store";
import { getCategory } from "@/data/categories";
import { formatClock, formatDate, formatINR, shortName } from "@/lib/format";
import { agreedPrice, latestQuotation, quotationTotal } from "@/lib/pricing";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BookingCard({ booking, role, compact }: { booking: Booking; role: "customer" | "provider"; compact?: boolean }) {
  const lookup = useLookup();
  const provider = lookup.provider(booking.providerId);
  const customer = lookup.user(booking.customerId);
  const other = role === "customer" ? { name: provider?.name ?? "Provider", avatar: provider?.avatar } : { name: shortName(customer?.name ?? "Customer"), avatar: customer?.avatar };
  const agreed = agreedPrice(booking);
  const latest = latestQuotation(booking);
  const price = agreed || (latest ? quotationTotal(latest) : 0);
  const cat = getCategory(booking.categoryId);
  return (
    <Link
      to={role === "customer" ? "/customer/bookings/$bookingId" : "/provider/bookings/$bookingId"}
      params={{ bookingId: booking.id }}
      className={cn("surface surface-interactive block p-4", compact ? "" : "sm:p-5")}
    >
      <div className="flex items-start gap-3">
        <UserAvatar name={other.name} src={other.avatar} size={compact ? "sm" : "md"} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold">{booking.title}</p>
          </div>
          <p className="truncate text-sm text-muted-foreground">{other.name} · {cat?.name}</p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className={cn("inline-flex items-center gap-1 font-medium", booking.mode === "quick" ? "text-primary" : "text-brand-dark")}>
          {booking.mode === "quick" ? <Zap className="size-3.5" /> : <CalendarRange className="size-3.5" />}
          {booking.mode === "quick" ? "Quick" : "Planned"}
        </span>
        <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" /> {formatDate(`${booking.date}T12:00:00`)} · {formatClock(booking.time)}</span>
        <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {booking.address.area}</span>
        <span className="font-mono">{booking.id}</span>
        {price > 0 && <span className="ml-auto text-sm font-semibold text-foreground">{formatINR(price)}{!agreed && " (quoted)"}</span>}
      </div>
    </Link>
  );
}

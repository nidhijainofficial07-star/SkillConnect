import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/common/bits";
import { useApp, useSession } from "@/context/app-store";
import { formatDate, timeAgo } from "@/lib/format";
import type { Mode, NotificationCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATS: (NotificationCategory | "all")[] = [
  "all",
  "booking",
  "quotation",
  "payment",
  "message",
  "review",
  "system",
];

export function NotificationCenter({ audience }: { audience: Mode }) {
  const { state, markNotificationRead, markAllNotificationsRead } = useApp();
  const { user } = useSession();
  const [cat, setCat] = useState<(typeof CATS)[number]>("all");
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);
  const list = state.notifications.filter(
    (n) =>
      n.userId === user?.id && n.audience === audience && (cat === "all" || n.category === cat),
  );
  const unread = list.filter((n) => !n.read).length;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        description={`${unread} unread`}
        actions={
          <Button
            variant="outline"
            disabled={!unread}
            onClick={() => user && markAllNotificationsRead(user.id, audience)}
          >
            <CheckCheck /> Mark all as read
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <Button
            key={c}
            size="sm"
            variant={cat === c ? "default" : "outline"}
            className="capitalize"
            onClick={() => setCat(c)}
          >
            {c}
          </Button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" />
      ) : (
        <ul className="surface divide-y">
          {list.map((n) => (
            <li key={n.id} className={cn("flex gap-3 p-4", !n.read && "bg-secondary/40")}>
              <span
                className={cn(
                  "mt-1.5 size-2.5 shrink-0 rounded-full",
                  n.read ? "bg-muted-foreground/30" : "bg-primary",
                )}
              />
              <div className="flex-1">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  <span className="capitalize">{n.category}</span> ·{" "}
                  {now ? timeAgo(n.createdAt, now) : formatDate(n.createdAt)}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                {n.link && (
                  <Button asChild size="sm" variant="ghost">
                    <Link to={n.link} onClick={() => markNotificationRead(n.id)}>
                      View
                    </Link>
                  </Button>
                )}
                {!n.read && (
                  <Button size="sm" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                    Mark read
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

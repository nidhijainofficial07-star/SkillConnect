import { CheckCircle2, CircleAlert, Clock, FileText, HelpCircle, Play, Send, ThumbsUp } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { ProgressUpdate } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICON = { created: Send, accepted: ThumbsUp, started: Play, update: FileText, completed: CheckCircle2, issue: CircleAlert, question: HelpCircle, confirmed: CheckCircle2, status: Clock };

export function ProgressTimeline({ items }: { items: ProgressUpdate[] }) {
  const sorted = [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return (
    <ol className="relative space-y-5 border-l-2 border-border pl-6">
      {sorted.map((u) => {
        const Icon = ICON[u.type];
        return (
          <li key={u.id} className="relative">
            <span className={cn("absolute -left-[2.15rem] grid size-7 place-items-center rounded-full ring-4 ring-card", u.type === "issue" ? "bg-destructive-soft text-destructive" : u.type === "completed" || u.type === "confirmed" ? "bg-success text-success-foreground" : u.by === "provider" ? "bg-primary text-primary-foreground" : "bg-secondary text-primary")}>
              <Icon className="size-3.5" />
            </span>
            <p className="text-sm text-foreground">{u.note}</p>
            <p className="text-xs text-muted-foreground">{formatDateTime(u.createdAt)} · {u.by === "system" ? "SkillConnect" : u.by === "provider" ? "Provider" : "Customer"}</p>
            {u.photos.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {u.photos.map((p, i) => (
                  <figure key={i} className="relative">
                    <img src={p.url} alt={`${p.stage} service`} className="size-24 rounded-lg object-cover" />
                    <figcaption className="absolute bottom-1 left-1 rounded bg-foreground/70 px-1.5 text-[10px] font-medium capitalize text-background">{p.stage}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

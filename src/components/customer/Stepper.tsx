import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-6 flex items-center gap-2 overflow-x-auto pb-1" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex shrink-0 items-center gap-2">
          <span className={cn("grid size-7 place-items-center rounded-full text-xs font-semibold", i < current ? "bg-success text-success-foreground" : i === current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")} aria-current={i === current ? "step" : undefined}>
            {i < current ? <Check className="size-4" /> : i + 1}
          </span>
          <span className={cn("text-sm", i === current ? "font-semibold text-foreground" : "text-muted-foreground")}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-border" />}
        </li>
      ))}
    </ol>
  );
}

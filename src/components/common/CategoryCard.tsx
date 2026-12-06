import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/format";
import type { Category } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";

export function CategoryCard({ category, onClick, selected, compact }: { category: Category; onClick?: () => void; selected?: boolean; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "group flex w-full flex-col items-start gap-3 rounded-2xl border bg-card p-4 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card",
        selected && "border-primary bg-secondary ring-2 ring-primary/20",
        compact && "items-center p-3 text-center",
      )}
    >
      <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <CategoryIcon icon={category.icon} />
      </span>
      <span>
        <span className="block text-sm font-semibold text-foreground">{category.name}</span>
        {!compact && <span className="mt-0.5 block text-xs text-muted-foreground">From {formatINR(category.startingFrom)}</span>}
      </span>
    </button>
  );
}

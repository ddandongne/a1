import { STEPS } from "@/data/steps"
import { cn } from "@/lib/utils"

export function StepList({ current, onSelect }: { current: string; onSelect: (id: string) => void }) {
  return (
    <nav className="space-y-0.5 p-2">
      {STEPS.map((s) => {
        const active = s.id === current
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(s.id)}
            className={cn(
              "flex w-full items-start gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-accent",
              s.sub && "pl-7",
              active && "bg-sel hover:bg-sel"
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full border px-1 font-hand text-sm font-bold",
                active ? "border-foreground bg-hl text-black" : "bg-card",
                s.sub && "h-5 min-w-5 text-xs"
              )}
            >
              {s.num}
            </span>
            <span className="min-w-0">
              <span className={cn("block text-sm leading-5", active ? "font-bold" : "font-medium")}>{s.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{s.short}</span>
            </span>
          </button>
        )
      })}
    </nav>
  )
}

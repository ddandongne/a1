import { useEffect, useRef } from "react"
import { ChevronRight, FolderOpen, Folder } from "lucide-react"
import { ROOT, type TreeNode } from "@/data/tree"
import { KINDS } from "@/data/kinds"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface Props {
  selected: string | null
  expanded: Set<string>
  onToggle: (path: string) => void
  onSelect: (path: string) => void
}

export function FileTree({ selected, expanded, onToggle, onSelect }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!selected) return
    const el = ref.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(selected)}"]`)
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [selected, expanded])
  return (
    <div ref={ref} role="tree" className="py-2 text-[13px]">
      <div className="flex items-center gap-1.5 px-3 py-1 font-mono text-xs font-semibold text-muted-foreground">
        <FolderOpen className="size-3.5" /> todo-app/
      </div>
      {ROOT.children!.map((n) => (
        <Node key={n.path} node={n} depth={0} {...{ selected, expanded, onToggle, onSelect }} />
      ))}
    </div>
  )
}

function Node({ node, depth, selected, expanded, onToggle, onSelect }: Props & { node: TreeNode; depth: number }) {
  const isDir = node.type === "dir"
  const open = expanded.has(node.path)
  const meta = KINDS[node.kind]
  const Icon = isDir ? (open ? FolderOpen : Folder) : meta.icon
  const active = selected === node.path
  return (
    <div role="treeitem" aria-expanded={isDir ? open : undefined} aria-selected={active}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-path={node.path}
            onClick={() => (isDir ? onToggle(node.path) : onSelect(node.path))}
            className={cn(
              "group flex w-full items-start gap-1.5 py-[3px] pr-2 text-left transition-colors hover:bg-accent",
              active && "bg-sel hover:bg-sel"
            )}
            style={{ paddingLeft: 10 + depth * 14 }}
          >
            <ChevronRight
              className={cn("mt-[3px] size-3.5 shrink-0 text-muted-foreground transition-transform", !isDir && "invisible", open && "rotate-90")}
            />
            <Icon className={cn("mt-[2px] size-4 shrink-0", isDir ? "text-amber-500" : meta.tone)} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className={cn("truncate font-mono", isDir && "font-semibold", active && "font-semibold")}>
                  {node.name}
                  {isDir && "/"}
                </span>
                {node.loop && (
                  <span className="shrink-0 rounded bg-teal/20 px-1 text-[10px] leading-4 font-bold text-teal-ink">L</span>
                )}
                {!isDir && node.kind !== "app" && node.kind !== "config" && (
                  <span className={cn("shrink-0 text-[10px] font-medium opacity-70", meta.tone)}>{meta.label}</span>
                )}
              </span>
              <span className="block truncate text-[11px] leading-4 text-muted-foreground">{node.desc}</span>
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <div className="font-mono">{node.path}{isDir ? "/" : ""}</div>
          <div>{node.desc}</div>
          {meta.hint && <div className="opacity-70">용도: {meta.label} — {meta.hint}</div>}
        </TooltipContent>
      </Tooltip>
      {isDir && open && node.children?.map((c) => (
        <Node key={c.path} node={c} depth={depth + 1} {...{ selected, expanded, onToggle, onSelect }} />
      ))}
    </div>
  )
}

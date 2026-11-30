import { createContext, useContext, type ReactNode } from "react"
import { NODE_BY_PATH } from "@/data/tree"
import { KINDS } from "@/data/kinds"
import { cn } from "@/lib/utils"
import { Repeat, HelpCircle, AlertTriangle, Lightbulb, Eye } from "lucide-react"

export const FileNavCtx = createContext<{ selected: string | null; open: (path: string) => void }>({
  selected: null,
  open: () => {},
})

/** 설명 안의 파일 링크. 누르면 상단 뷰어와 우측 트리가 함께 선택된다. */
export function F({ p, children }: { p: string; children?: ReactNode }) {
  const { open, selected } = useContext(FileNavCtx)
  const node = NODE_BY_PATH.get(p)
  const meta = node ? KINDS[node.kind] : null
  const Icon = meta?.icon
  const label = children ?? p.split("/").pop()
  return (
    <button
      type="button"
      onClick={() => open(p)}
      title={node ? `${p} — ${node.desc}` : p}
      className={cn(
        "mx-0.5 inline-flex translate-y-[1px] items-center gap-1 rounded-md border px-1.5 py-px align-baseline font-mono text-[0.82em] transition-colors",
        "hover:border-foreground/40 hover:bg-accent",
        selected === p ? "border-foreground/50 bg-sel" : "bg-code"
      )}
    >
      {Icon && <Icon className={cn("size-3.5 shrink-0", meta?.tone)} />}
      <span>{label}</span>
      {node?.loop && <span className="rounded bg-teal/20 px-1 font-sans text-[0.75em] font-bold text-teal-ink">L</span>}
    </button>
  )
}

export function H({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 mb-3 flex items-center gap-2 text-lg font-bold tracking-tight">{children}</h3>
}

export function Pp({ children }: { children: ReactNode }) {
  return <p className="my-3 leading-7 text-foreground/90">{children}</p>
}

export function Ul({ children }: { children: ReactNode }) {
  return <ul className="my-3 list-disc space-y-1.5 pl-5 leading-7 marker:text-muted-foreground">{children}</ul>
}

export function Ol({ children }: { children: ReactNode }) {
  return <ol className="my-3 list-decimal space-y-1.5 pl-5 leading-7 marker:font-bold marker:text-muted-foreground">{children}</ol>
}

const CALLOUT = {
  why: { icon: HelpCircle, title: "왜 이렇게 만들었나", cls: "border-hl bg-hl-soft/50 dark:bg-hl-soft/30" },
  loop: { icon: Repeat, title: "루프 포인트", cls: "border-teal bg-teal/10" },
  warn: { icon: AlertTriangle, title: "만약 이게 없다면", cls: "border-orange bg-orange/10" },
  tip: { icon: Lightbulb, title: "팁", cls: "border-border bg-muted" },
  see: { icon: Eye, title: "지금 일어나는 일", cls: "border-border bg-card" },
} as const

export function Callout({ kind, title, children }: { kind: keyof typeof CALLOUT; title?: string; children: ReactNode }) {
  const c = CALLOUT[kind]
  const Icon = c.icon
  return (
    <div className={cn("my-4 rounded-lg border-l-4 px-4 py-3", c.cls)}>
      <div className="mb-1 flex items-center gap-1.5 text-sm font-bold">
        <Icon className="size-4" />
        {title ?? c.title}
      </div>
      <div className="text-[0.95em] leading-7 [&_ul]:my-1">{children}</div>
    </div>
  )
}

/** 시간 순서 흐름 (번호 붙은 타임라인) */
export function Flow({ items }: { items: { who: string; what: ReactNode }[] }) {
  return (
    <ol className="my-4 space-y-0 border-l-2 border-dashed border-teal/60 pl-0">
      {items.map((it, i) => (
        <li key={i} className="relative pb-3 pl-6">
          <span className="absolute top-0.5 -left-[11px] flex size-5 items-center justify-center rounded-full bg-teal text-[11px] font-bold text-white">
            {i + 1}
          </span>
          <span className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">{it.who}</span>
          <span className="leading-7">{it.what}</span>
        </li>
      ))}
    </ol>
  )
}

export function Mono({ children }: { children: ReactNode }) {
  return (
    <pre className="my-3 overflow-x-auto rounded-lg border bg-code p-3 font-mono text-[0.8rem] leading-6 whitespace-pre">{children}</pre>
  )
}

export function M({ children }: { children: ReactNode }) {
  return <span className="marker font-semibold">{children}</span>
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 text-left font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t align-top">
              {r.map((c, j) => (
                <td key={j} className="px-3 py-2 leading-6">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

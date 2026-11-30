import { FileQuestion, Repeat } from "lucide-react"
import { NODE_BY_PATH } from "@/data/tree"
import { KINDS } from "@/data/kinds"
import { FILES } from "@/data/files"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

function lineClass(line: string, path: string) {
  const t = line.trim()
  if (path.endsWith(".md")) {
    if (t.startsWith("#")) return "font-bold text-foreground"
    if (t.startsWith("---") || t.startsWith("|---")) return "text-muted-foreground/60"
  }
  if (path.endsWith(".feature")) {
    if (/^(Feature|Scenario)/.test(t)) return "font-bold text-foreground"
    if (/^(Given|When|Then|And)/.test(t)) return "text-teal-ink"
    if (t.startsWith("#")) return "text-orange"
  }
  if (t.startsWith("//") || t.startsWith("#")) return "text-muted-foreground"
  return "text-foreground/90"
}

export function FileViewer({ path }: { path: string | null }) {
  if (!path) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground">
        <FileQuestion className="size-8 opacity-50" />
        설명 속 파일 칩이나 우측 트리의 파일을 누르면 여기에 내용이 나옵니다.
      </div>
    )
  }
  const node = NODE_BY_PATH.get(path)
  const meta = node ? KINDS[node.kind] : null
  const Icon = meta?.icon
  const content = FILES[path] ?? "(이 파일의 예시 내용이 없습니다)"
  const lines = content.split("\n")
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b bg-card px-4 py-2">
        {Icon && <Icon className={cn("size-4", meta?.tone)} />}
        <span className="font-mono text-sm font-semibold">{path}</span>
        {meta && (
          <Badge variant="outline" className={cn("font-normal", meta.tone)}>
            {meta.label}
          </Badge>
        )}
        {node?.loop && (
          <Badge className="bg-teal/20 font-semibold text-teal-ink">
            <Repeat /> 루프 요소
          </Badge>
        )}
        <span className="ml-auto truncate text-xs text-muted-foreground">{node?.desc}</span>
      </div>
      <ScrollArea className="min-h-0 flex-1 bg-code">
        <pre className="py-3 font-mono text-[12.5px] leading-[1.7]">
          {lines.map((l, i) => (
            <div key={i} className="flex hover:bg-accent/60">
              <span className="w-12 shrink-0 pr-3 text-right text-muted-foreground/50 select-none">{i + 1}</span>
              <span className={cn("pr-6 whitespace-pre", lineClass(l, path))}>{l || " "}</span>
            </div>
          ))}
        </pre>
      </ScrollArea>
      <div className="border-t bg-card px-4 py-1 text-[11px] text-muted-foreground">
        예시 내용입니다. 실제 동작 코드가 아니라 이 파일이 하네스에서 맡는 역할을 보여줍니다.
      </div>
    </div>
  )
}

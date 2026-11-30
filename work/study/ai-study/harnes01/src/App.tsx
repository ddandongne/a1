import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Moon, Sun, Repeat, ChevronLeft, ChevronRight } from "lucide-react"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { TooltipProvider } from "@/components/ui/tooltip"
import { StepList } from "@/components/StepList"
import { FileTree } from "@/components/FileTree"
import { FileViewer } from "@/components/FileViewer"
import { FileNavCtx } from "@/components/prose"
import { STEPS } from "@/data/steps"
import { ancestorsOf, NODE_BY_PATH } from "@/data/tree"
import { KINDS } from "@/data/kinds"

function useTheme() {
  const [dark, setDark] = useState(() => {
    try {
      const s = localStorage.getItem("theme")
      if (s) return s === "dark"
    } catch {
      /* ignore */
    }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
  })
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    try {
      localStorage.setItem("theme", dark ? "dark" : "light")
    } catch {
      /* ignore */
    }
  }, [dark])
  return [dark, setDark] as const
}

const DEFAULT_OPEN = [".claude", ".claude/commands", ".claude/hooks", "harness", "harness/loop", "harness/verify", "harness/state"]

export default function App() {
  const [dark, setDark] = useTheme()
  const [stepId, setStepId] = useState(STEPS[0].id)
  const [file, setFile] = useState<string | null>(STEPS[0].file ?? null)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(DEFAULT_OPEN))
  const bodyRef = useRef<HTMLDivElement>(null)

  const step = STEPS.find((s) => s.id === stepId)!
  const idx = STEPS.indexOf(step)

  const openFile = useCallback((path: string) => {
    if (!NODE_BY_PATH.has(path)) return
    setFile(path)
    setExpanded((prev) => {
      const next = new Set(prev)
      ancestorsOf(path).forEach((a) => next.add(a))
      return next
    })
  }, [])

  const selectStep = useCallback(
    (id: string) => {
      setStepId(id)
      const s = STEPS.find((x) => x.id === id)
      if (s?.file) openFile(s.file)
      bodyRef.current?.scrollTo({ top: 0 })
    },
    [openFile]
  )

  const toggle = useCallback((p: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(p)) next.delete(p)
      else next.add(p)
      return next
    })
  }, [])

  const nav = useMemo(() => ({ selected: file, open: openFile }), [file, openFile])

  return (
    <TooltipProvider>
      <FileNavCtx.Provider value={nav}>
        <div className="flex h-full flex-col">
          <header className="flex h-12 shrink-0 items-center gap-3 border-b bg-card px-4">
            <div className="flex size-7 items-center justify-center rounded-md bg-hl text-black">
              <Repeat className="size-4" />
            </div>
            <h1 className="font-hand text-2xl leading-none font-bold">
              하네스 루프 해부도 <span className="text-base font-normal text-muted-foreground">— Todo 리스트 페이지가 만들어지기까지</span>
            </h1>
            <div className="ml-auto flex items-center gap-3">
              <Legend />
              <Button variant="ghost" size="icon" onClick={() => setDark((d) => !d)} aria-label="테마 전환">
                {dark ? <Sun /> : <Moon />}
              </Button>
            </div>
          </header>

          <ResizablePanelGroup direction="horizontal" className="min-h-0 flex-1" autoSaveId="harness-h">
            <ResizablePanel defaultSize={17} minSize={12} className="bg-card">
              <div className="flex h-full flex-col">
                <div className="border-b px-4 py-2 text-xs font-semibold text-muted-foreground">단계</div>
                <ScrollArea className="min-h-0 flex-1">
                  <StepList current={stepId} onSelect={selectStep} />
                </ScrollArea>
              </div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize={56} minSize={30}>
              <ResizablePanelGroup direction="vertical" autoSaveId="harness-v">
                <ResizablePanel defaultSize={36} minSize={12}>
                  <FileViewer path={file} />
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={64} minSize={20}>
                  <div className="flex h-full flex-col">
                    <div className="flex items-center gap-2 border-b bg-card px-5 py-2">
                      <span className="flex h-6 min-w-6 items-center justify-center rounded-full border border-foreground bg-hl px-1 font-hand text-sm font-bold text-black">
                        {step.num}
                      </span>
                      <h2 className="font-semibold">{step.title}</h2>
                      <span className="text-sm text-muted-foreground">— {step.short}</span>
                      <div className="ml-auto flex gap-1">
                        <Button variant="outline" size="sm" disabled={idx === 0} onClick={() => selectStep(STEPS[idx - 1].id)}>
                          <ChevronLeft /> 이전
                        </Button>
                        <Button variant="outline" size="sm" disabled={idx === STEPS.length - 1} onClick={() => selectStep(STEPS[idx + 1].id)}>
                          다음 <ChevronRight />
                        </Button>
                      </div>
                    </div>
                    <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto">
                      <article key={step.id} className="mx-auto max-w-3xl px-6 py-5 pb-16">
                        {step.body()}
                      </article>
                    </div>
                  </div>
                </ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize={27} minSize={16} className="bg-card">
              <div className="flex h-full flex-col">
                <div className="border-b px-4 py-2 text-xs font-semibold text-muted-foreground">todo-harness-design.md 구조</div>
                <ScrollArea className="min-h-0 flex-1">
                  <FileTree selected={file} expanded={expanded} onToggle={toggle} onSelect={openFile} />
                </ScrollArea>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </FileNavCtx.Provider>
    </TooltipProvider>
  )
}

function Legend() {
  const keys = ["loop", "agent", "hook", "verify", "state", "accept"] as const
  return (
    <div className="hidden items-center gap-3 text-xs text-muted-foreground xl:flex">
      {keys.map((k) => {
        const m = KINDS[k]
        const I = m.icon
        return (
          <span key={k} className="flex items-center gap-1">
            <I className={`size-3.5 ${m.tone}`} />
            {m.label}
          </span>
        )
      })}
      <span className="flex items-center gap-1">
        <span className="rounded bg-teal/20 px-1 text-[10px] font-bold text-teal-ink">L</span>루프 요소
      </span>
    </div>
  )
}

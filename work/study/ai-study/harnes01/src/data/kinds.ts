import {
  BookOpenText,
  Bot,
  ClipboardCheck,
  Cog,
  FileCode2,
  FlaskConical,
  Folder,
  Gauge,
  History,
  Layers,
  ListChecks,
  Repeat,
  ScrollText,
  ShieldAlert,
  SquareTerminal,
  Webhook,
  Lightbulb,
  type LucideIcon,
} from "lucide-react"
import type { Kind } from "./tree"

export interface KindMeta {
  label: string
  icon: LucideIcon
  /** tailwind 색 클래스 (텍스트) */
  tone: string
  hint: string
}

export const KINDS: Record<Kind, KindMeta> = {
  rule: { label: "규칙", icon: ScrollText, tone: "text-orange", hint: "에이전트가 항상 따르는 지시" },
  spec: { label: "명세", icon: BookOpenText, tone: "text-sky-600 dark:text-sky-400", hint: "무엇을 만들지" },
  accept: { label: "완료기준", icon: ClipboardCheck, tone: "text-emerald-600 dark:text-emerald-400", hint: "끝났는지 기계가 판정하는 기준" },
  decision: { label: "결정", icon: Lightbulb, tone: "text-amber-600 dark:text-amber-400", hint: "왜 그렇게 정했는지" },
  config: { label: "설정", icon: Cog, tone: "text-muted-foreground", hint: "도구 설정" },
  agent: { label: "에이전트", icon: Bot, tone: "text-violet-600 dark:text-violet-400", hint: "역할을 나눈 서브에이전트" },
  command: { label: "커맨드", icon: SquareTerminal, tone: "text-teal-ink", hint: "사람이 /이름 으로 시작" },
  hook: { label: "hook", icon: Webhook, tone: "text-rose-600 dark:text-rose-400", hint: "이벤트마다 자동 실행" },
  guard: { label: "가드", icon: ShieldAlert, tone: "text-rose-600 dark:text-rose-400", hint: "위험 행동 차단" },
  loop: { label: "루프", icon: Repeat, tone: "text-teal-ink", hint: "반복·종료·재시도 규칙" },
  verify: { label: "검증", icon: ListChecks, tone: "text-emerald-600 dark:text-emerald-400", hint: "성공/실패를 객관적으로 판정" },
  state: { label: "기억", icon: History, tone: "text-amber-600 dark:text-amber-400", hint: "루프 사이에 이어지는 상태" },
  context: { label: "컨텍스트", icon: Layers, tone: "text-sky-600 dark:text-sky-400", hint: "매 반복 주입할 정보" },
  eval: { label: "평가", icon: Gauge, tone: "text-fuchsia-600 dark:text-fuchsia-400", hint: "하네스 자체 품질 측정" },
  app: { label: "앱", icon: FileCode2, tone: "text-muted-foreground", hint: "루프가 만들어내는 결과물" },
  test: { label: "테스트", icon: FlaskConical, tone: "text-emerald-600 dark:text-emerald-400", hint: "판정의 근거" },
  dir: { label: "폴더", icon: Folder, tone: "text-muted-foreground", hint: "" },
}

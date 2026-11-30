// 손그림(두들) 스타일 SVG 부품.
// 검은 잉크 선 + 노란 형광펜 + 청록 화살표 + 손글씨(Gaegu). 종이는 항상 흰색.
import { createContext, useContext, useId, type ReactNode } from "react"

export const INK = "#1d1d1f"
export const YEL = "#ffd83d"
export const TEAL = "#3cc8c0"
export const ORANGE = "#f07b3f"
export const PAPER = "#fffdf8"
export const GRAY = "#8a8a8a"

type P = { x: number; y: number }

export function Sheet({
  w = 800,
  h = 420,
  children,
  label,
}: {
  w?: number
  h?: number
  children: ReactNode
  label: string
}) {
  const id = useId().replace(/:/g, "")
  return (
    <figure className="my-5">
      <div className="overflow-hidden rounded-xl border border-black/10 shadow-sm" style={{ background: PAPER }}>
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="block h-auto w-full">
          <defs>
            <filter id={`rough-${id}`} filterUnits="userSpaceOnUse" x={-1000} y={-1000} width={w + 2000} height={h + 2000}>
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" />
              <feDisplacementMap in="SourceGraphic" scale="2.2" />
            </filter>
            <marker id={`ah-ink-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M1 1 L9 5 L1 9" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
            <marker id={`ah-teal-${id}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 Z" fill={TEAL} />
            </marker>
            <marker id={`ah-or-${id}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 Z" fill={ORANGE} />
            </marker>
          </defs>
          <SheetCtx id={id}>{children}</SheetCtx>
        </svg>
      </div>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">{label}</figcaption>
    </figure>
  )
}

// 필터/마커 id 를 자식에게 전달
const IdCtx = createContext("")
function SheetCtx({ id, children }: { id: string; children: ReactNode }) {
  return (
    <IdCtx.Provider value={id}>
      <g fontFamily="Gaegu, 'Nanum Pen Script', cursive">{children}</g>
    </IdCtx.Provider>
  )
}
function useRough() {
  return `url(#rough-${useContext(IdCtx)})`
}
function useHead(c: "ink" | "teal" | "or") {
  return `url(#ah-${c}-${useContext(IdCtx)})`
}

/** 잉크 선 묶음: 살짝 흔들리는 손그림 효과 */
export function Ink({ children, sw = 2.4 }: { children: ReactNode; sw?: number }) {
  const rough = useRough()
  return (
    <g filter={rough} stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {children}
    </g>
  )
}

export function T({
  x,
  y,
  children,
  size = 20,
  anchor = "middle",
  weight = 700,
  color = INK,
  rotate,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  anchor?: "start" | "middle" | "end"
  weight?: number
  color?: string
  rotate?: number
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      dominantBaseline="middle"
      fill={color}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
    >
      {children}
    </text>
  )
}

/** 형광펜 칠 (글자 뒤) */
export function Marker({ x, y, w, h = 18, color = YEL, skew = -1 }: { x: number; y: number; w: number; h?: number; color?: string; skew?: number }) {
  return (
    <path
      d={`M${x} ${y + 2} Q${x + w / 2} ${y + skew} ${x + w} ${y + 1} L${x + w - 2} ${y + h} Q${x + w / 2} ${y + h + 2} ${x + 1} ${y + h - 1} Z`}
      fill={color}
      opacity={0.85}
    />
  )
}

/** 형광펜 밑줄 */
export function Underline({ x1, x2, y, color = YEL, w = 7 }: { x1: number; x2: number; y: number; color?: string; w?: number }) {
  return <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 3} ${x2} ${y - 1}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.9} />
}

/** 강조용 짧은 빗금 (반짝 선) */
export function Sparks({ x, y, r = 22, from = -150, to = -30, n = 3, color = YEL }: { x: number; y: number; r?: number; from?: number; to?: number; n?: number; color?: string }) {
  const lines = Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / Math.max(1, n - 1)) * Math.PI) / 180
    return [x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10)]
  })
  return (
    <g stroke={color} strokeWidth={4} strokeLinecap="round">
      {lines.map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} />
      ))}
    </g>
  )
}

export function Box({
  x,
  y,
  w,
  h,
  r = 10,
  fill = "none",
  dash,
  sw,
}: {
  x: number
  y: number
  w: number
  h: number
  r?: number
  fill?: string
  dash?: boolean
  sw?: number
}) {
  return (
    <Ink sw={sw}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} strokeDasharray={dash ? "8 7" : undefined} />
    </Ink>
  )
}

export function Pill({ x, y, w, h = 36, fill = "#fff", children, size = 18 }: { x: number; y: number; w: number; h?: number; fill?: string; children: ReactNode; size?: number }) {
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} r={h / 2} fill={fill} />
      <T x={x + w / 2} y={y + h / 2 + 1} size={size}>
        {children}
      </T>
    </g>
  )
}

export function Card({ x, y, w, h, fill = "#fff", title, sub, size = 19 }: { x: number; y: number; w: number; h: number; fill?: string; title: ReactNode; sub?: ReactNode; size?: number }) {
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} fill={fill} />
      <T x={x + w / 2} y={y + (sub ? h / 2 - 9 : h / 2 + 1)} size={size}>
        {title}
      </T>
      {sub && (
        <T x={x + w / 2} y={y + h / 2 + 13} size={14} weight={400} color="#444">
          {sub}
        </T>
      )}
    </g>
  )
}

/** 화살표. d 는 SVG path. kind: ink(가는 검정) / teal(굵은 청록) / or(주황) */
export function Arrow({ d, kind = "ink", dash }: { d: string; kind?: "ink" | "teal" | "or"; dash?: boolean }) {
  const color = kind === "teal" ? TEAL : kind === "or" ? ORANGE : INK
  const sw = kind === "ink" ? 2.2 : 6
  const rough = useRough()
  const mk = useHead(kind)
  return (
    <g filter={kind === "ink" ? rough : undefined}>
      <path d={d} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={dash ? "7 7" : undefined} markerEnd={mk} />
    </g>
  )
}

export function Check({ x, y, s = 18, on = true }: P & { s?: number; on?: boolean }) {
  return (
    <Ink sw={2.2}>
      <rect x={x} y={y} width={s} height={s} rx={3} fill="#fff" />
      {on && <path d={`M${x + 3} ${y + s * 0.5} L${x + s * 0.42} ${y + s - 3} L${x + s + 3} ${y - 3}`} strokeWidth={2.8} />}
    </Ink>
  )
}

export function Cross({ x, y, s = 18 }: P & { s?: number }) {
  return (
    <Ink sw={2.2}>
      <rect x={x} y={y} width={s} height={s} rx={3} fill="#fff" />
      <path d={`M${x + 4} ${y + 4} L${x + s - 4} ${y + s - 4} M${x + s - 4} ${y + 4} L${x + 4} ${y + s - 4}`} stroke={ORANGE} strokeWidth={3} />
    </Ink>
  )
}

/* ---------------- 아이콘 ---------------- */

export function Doc({ x, y, w = 52, h = 64, lines = 4, fill = "#fff" }: P & { w?: number; h?: number; lines?: number; fill?: string }) {
  const f = 14
  return (
    <Ink>
      <path d={`M${x} ${y} H${x + w - f} L${x + w} ${y + f} V${y + h} H${x} Z`} fill={fill} />
      <path d={`M${x + w - f} ${y} V${y + f} H${x + w}`} />
      {Array.from({ length: lines }, (_, i) => (
        <line key={i} x1={x + 9} x2={x + w - (i % 2 ? 18 : 10)} y1={y + 22 + i * 10} y2={y + 22 + i * 10} strokeWidth={2} />
      ))}
    </Ink>
  )
}

export function ChecklistDoc({ x, y, w = 70, h = 84, rows = 3 }: P & { w?: number; h?: number; rows?: number }) {
  return (
    <g>
      <Doc x={x} y={y} w={w} h={h} lines={0} />
      {Array.from({ length: rows }, (_, i) => (
        <g key={i}>
          <Check x={x + 10} y={y + 20 + i * 20} s={13} />
          <Ink sw={2}>
            <line x1={x + 30} x2={x + w - 10} y1={y + 27 + i * 20} y2={y + 27 + i * 20} />
          </Ink>
        </g>
      ))}
    </g>
  )
}

export function Robot({ x, y, s = 1, color = "#fff", label }: P & { s?: number; color?: string; label?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Ink>
        <line x1={0} y1={-34} x2={0} y2={-24} />
        <circle cx={0} cy={-37} r={4} fill={YEL} />
        <rect x={-24} y={-24} width={48} height={38} rx={10} fill={color} />
        <circle cx={-9} cy={-6} r={3.5} fill={INK} />
        <circle cx={9} cy={-6} r={3.5} fill={INK} />
        <path d="M-8 5 Q0 10 8 5" />
        <rect x={-18} y={18} width={36} height={22} rx={6} fill={color} />
      </Ink>
      {label && (
        <T x={0} y={58} size={17}>
          {label}
        </T>
      )}
    </g>
  )
}

export function Person({ x, y, s = 1, label }: P & { s?: number; label?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Ink>
        <circle cx={0} cy={-22} r={13} fill="#fff" />
        <path d="M-9 -27 Q0 -40 10 -28" strokeWidth={3} />
        <path d="M-22 22 Q-20 -4 0 -6 Q20 -4 22 22 Z" fill="#fff" />
        <path d="M0 -6 L-3 8 L0 14 L3 8 Z" fill={INK} />
      </Ink>
      {label && (
        <T x={0} y={40} size={17}>
          {label}
        </T>
      )}
    </g>
  )
}

export function Magnifier({ x, y, s = 1 }: P & { s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Ink sw={3}>
        <circle cx={0} cy={0} r={16} fill="#fff" />
        <line x1={11} y1={11} x2={26} y2={26} strokeWidth={5} />
        <path d="M-7 0 L-2 6 L8 -6" stroke={TEAL} strokeWidth={3.5} />
      </Ink>
    </g>
  )
}

export function Wrench({ x, y, s = 1 }: P & { s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-45)`}>
      <Ink sw={2.4}>
        <rect x={-4} y={-2} width={8} height={30} rx={3} fill={ORANGE} />
        <path d="M-11 -14 A12 12 0 1 0 11 -14 L6 -14 L6 -4 L-6 -4 L-6 -14 Z" fill="#fff" />
      </Ink>
    </g>
  )
}

export function Terminal({ x, y, w = 70, h = 50, text = ">_" }: P & { w?: number; h?: number; text?: string }) {
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} r={6} fill="#fff" />
      <Ink sw={2}>
        <line x1={x} y1={y + 13} x2={x + w} y2={y + 13} />
        <circle cx={x + 8} cy={y + 6.5} r={2} />
        <circle cx={x + 15} cy={y + 6.5} r={2} />
        <circle cx={x + 22} cy={y + 6.5} r={2} />
      </Ink>
      <T x={x + 10} y={y + 31} size={18} anchor="start">
        {text}
      </T>
    </g>
  )
}

export function Gear({ x, y, r = 18 }: P & { r?: number }) {
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4
    return [x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)]
  })
  return (
    <Ink>
      {teeth.map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} strokeWidth={6} />
      ))}
      <circle cx={x} cy={y} r={r} fill="#fff" />
      <circle cx={x} cy={y} r={r * 0.38} />
    </Ink>
  )
}

export function Hourglass({ x, y, s = 1 }: P & { s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Ink>
        <line x1={-16} y1={-24} x2={16} y2={-24} strokeWidth={3} />
        <line x1={-16} y1={24} x2={16} y2={24} strokeWidth={3} />
        <path d="M-12 -24 Q-12 -6 0 0 Q-12 6 -12 24 M12 -24 Q12 -6 0 0 Q12 6 12 24" fill="#fff" />
        <path d="M-8 20 Q0 10 8 20 Z" fill={YEL} />
      </Ink>
    </g>
  )
}

export function Bolt({ x, y, s = 1 }: P & { s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Ink>
        <path d="M4 -20 L-10 4 L0 4 L-4 20 L10 -4 L0 -4 Z" fill={YEL} />
      </Ink>
    </g>
  )
}

export function Bulb({ x, y, s = 1 }: P & { s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sparks x={0} y={-6} r={22} from={-160} to={-20} n={5} />
      <Ink>
        <path d="M-12 6 Q-20 -6 -12 -18 Q0 -28 12 -18 Q20 -6 12 6 L8 12 H-8 Z" fill={YEL} />
        <line x1={-7} y1={17} x2={7} y2={17} />
        <line x1={-5} y1={22} x2={5} y2={22} />
      </Ink>
    </g>
  )
}

export function Folder({ x, y, w = 60, h = 44 }: P & { w?: number; h?: number }) {
  return (
    <Ink>
      <path d={`M${x} ${y + 8} V${y + h} H${x + w} V${y + 8} H${x + w * 0.45} L${x + w * 0.35} ${y} H${x} Z`} fill="#fff" />
      <line x1={x} y1={y + 16} x2={x + w} y2={y + 16} />
    </Ink>
  )
}

export function Brain({ x, y, s = 1 }: P & { s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Ink>
        <path d="M0 -26 Q-12 -32 -20 -22 Q-32 -20 -30 -6 Q-38 4 -28 14 Q-26 26 -12 24 Q-4 32 0 24 Q4 32 12 24 Q26 26 28 14 Q38 4 30 -6 Q32 -20 20 -22 Q12 -32 0 -26 Z" fill="#fff" />
        <path d="M0 -26 V24 M-18 -8 Q-10 -4 -14 6 M18 -8 Q10 -4 14 6 M-20 14 Q-12 12 -8 18 M20 14 Q12 12 8 18" strokeWidth={2} />
      </Ink>
    </g>
  )
}

/** 차단기(문지기) */
export function Gate({ x, y, open = false }: P & { open?: boolean }) {
  return (
    <g>
      <Ink>
        <rect x={x - 8} y={y - 10} width={16} height={60} rx={3} fill="#fff" />
        {open ? (
          <g>
            <path d={`M${x} ${y} L${x + 30} ${y - 70}`} strokeWidth={10} stroke={INK} />
            <path d={`M${x} ${y} L${x + 30} ${y - 70}`} strokeWidth={5} stroke="#fff" strokeDasharray="10 10" />
          </g>
        ) : (
          <g>
            <rect x={x} y={y - 6} width={150} height={14} rx={4} fill="#fff" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={x + 8 + i * 30} y={y - 6} width={14} height={14} fill={ORANGE} stroke="none" />
            ))}
          </g>
        )}
      </Ink>
    </g>
  )
}

/** 순환 화살표(루프) 원 */
export function LoopRing({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const arc = (a1: number, a2: number) => {
    const p = (a: number) => [cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r]
    const [x1, y1] = p(a1)
    const [x2, y2] = p(a2)
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`
  }
  return (
    <g>
      <Arrow d={arc(-80, 20)} kind="teal" />
      <Arrow d={arc(40, 140)} kind="teal" />
      <Arrow d={arc(160, 260)} kind="teal" />
    </g>
  )
}

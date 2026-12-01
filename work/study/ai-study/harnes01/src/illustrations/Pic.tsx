import { useState, type ComponentType } from "react"
import {
  IlBlocked, IlContext, IlEvals, IlGate, IlInnerLoop, IlMap, IlOutputs, IlPlanner, IlRetry,
  IlReviewer, IlRunLoop, IlStopGate, IlTaskLoop, IlTddPair, IlThreeLoops, IlTrigger, IlTwoFolders,
} from "./index"

const SCENES: Record<string, { svg: ComponentType; caption: string }> = {
  map: { svg: IlMap, caption: "하네스 지도: 지휘자와 서브에이전트가 같은 기준·기억 파일을 보며 루프를 돈다" },
  "two-folders": { svg: IlTwoFolders, caption: ".claude/ 는 언제 시작·차단할지(연결부), harness/ 는 무엇으로 판정할지(본체)" },
  trigger: { svg: IlTrigger, caption: "사람이 /feature list-page 를 입력하면 커맨드 파일의 절차가 메인 에이전트에게 들어간다" },
  context: { svg: IlContext, caption: "context-pack 에 적힌 최소 파일만 들어간다. 스펙에 페이징이 없어서 문서부터 고친다" },
  planner: { svg: IlPlanner, caption: "읽기 전용 planner 가 작업 8개로 쪼개 progress.md 에 쓴다. 아래층부터" },
  "task-loop": { svg: IlTaskLoop, caption: "작업 루프: 테스트 먼저 → 구현 → 검증 → 판정. 실패하면 요약만 들고 다시" },
  tdd: { svg: IlTddPair, caption: "tester 가 먼저 실패하는 테스트를 쓰고, implementer 는 테스트를 고칠 수 없다" },
  "inner-loop": { svg: IlInnerLoop, caption: "저장할 때마다 hook 이 타입체크·린트를 돌려 몇 초 만에 되돌려준다" },
  gate: { svg: IlGate, caption: "gate.sh 는 싼 검사부터. 실패하면 멈추고, 긴 로그는 3줄 요약이 된다" },
  reviewer: { svg: IlReviewer, caption: "reviewer 는 테스트가 못 보는 것을 본다. 수정 권한 없이 판정만" },
  retry: { svg: IlRetry, caption: "같은 원인으로 3번 실패하면 한 층 아래(스토어)로 접근을 바꾼다" },
  blocked: { svg: IlBlocked, caption: "한도를 넘으면 blocked 로 표시하고 시도 요약과 함께 사람을 부른다" },
  "stop-gate": { svg: IlStopGate, caption: "끝내려 하면 stop hook 이 전체 검증과 시나리오 체크를 돌려 빠진 게 있으면 돌려보낸다" },
  outputs: { svg: IlOutputs, caption: "루프가 남기는 것: 소스, 테스트, 그리고 기억" },
  "run-loop": { svg: IlRunLoop, caption: "run-loop.sh 는 작업마다 새 컨텍스트의 claude -p 를 띄운다. 이어주는 것은 오직 파일" },
  evals: { svg: IlEvals, caption: "대표 과제를 여러 번 돌려 측정하고, 규칙을 고친 뒤 다시 잰다" },
  "three-loops": { svg: IlThreeLoops, caption: "세 겹의 루프: 안쪽(초) · 작업(분) · 바깥(일)" },
}

/** Codex 로 만든 PNG 삽화. 파일이 없으면 손그림 SVG 로 대체한다. */
export function Pic({ id }: { id: keyof typeof SCENES }) {
  const [failed, setFailed] = useState(false)
  const scene = SCENES[id]
  if (failed) {
    const Svg = scene.svg
    return <Svg />
  }
  const src = `${import.meta.env.BASE_URL}illustrations/${id}.jpg`
  return (
    <figure className="my-5">
      <a href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
        <img src={src} alt={scene.caption} loading="lazy" onError={() => setFailed(true)} className="block h-auto w-full" />
      </a>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">{scene.caption}</figcaption>
    </figure>
  )
}

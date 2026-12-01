# harnes01 — 하네스 루프 해부도

Todo 리스트 페이지가 하네스(서브에이전트, hook, 검증 게이트, 루프 규칙)를 거쳐 만들어지는 과정을 단계별로 보여주는 학습용 React 앱.
원본 설계 문서: 저장소 `ddandongne/a1` 루트의 `todo-harness-design.md` (브랜치 `ccr-bfa78465-rmss4x`).

## 실행
- `npm install` → `npm run dev` (Vite)
- 검증: `npx tsc -b` 와 `npm run build` 가 통과해야 함

## 화면 구성 (바꾸지 말 것)
- 좌측: 단계 목록 / 중앙 위: 파일 내용 뷰어 / 가운데 크기 조절 막대 / 중앙 아래: 단계 설명 / 우측: 설계 문서 트리
- 설명 속 파일 칩(`<F p="..."/>`)을 누르면 위쪽 뷰어와 우측 트리가 함께 선택됨

## 어디를 고치나
| 바꾸고 싶은 것 | 파일 |
|---|---|
| 단계 설명 글 | `src/data/steps.tsx` (prose 부품: `src/components/prose.tsx`) |
| 우측 트리 항목·설명 | `src/data/tree.ts` (설계 문서 계층과 1:1 유지) |
| 용도 아이콘·색 | `src/data/kinds.ts` |
| 위쪽 뷰어의 파일 예시 내용 | `src/data/files.ts` |
| 삽화 | `public/illustrations/<id>.jpg`, 매핑·캡션은 `src/illustrations/Pic.tsx` |
| 레이아웃 | `src/App.tsx` |

## 규칙
- UI 는 shadcn/ui (`src/components/ui/`). shadcn CLI 를 쓸 수 있으면 CLI 로 추가, 아니면 shadcn 원본 형식으로 작성.
- 설계의 구성요소를 임의로 빼거나 단순화하지 않는다.
- `files.ts` 의 앱 소스(src/, tests/) 예시는 동작 코드가 아니라 개요(주석)만 둔다.
- 설명 속 파일 칩은 `tree.ts` 에 있는 경로만 쓴다 (없는 경로는 클릭해도 아무 일 없음).
- `.claude/commands/` 는 설계 문서를 따른 것. 최신 방식(`.claude/skills/`)은 0단계 팁에서 설명 중.

## 삽화 (Codex)
- 스타일: 흰 바탕 검은 잉크 손그림, 노란 형광펜, 청록 화살표, 주황은 실패·경고, 한국어 손글씨 라벨.
- 프롬프트와 스타일 참고 이미지: `illustration-src/prompts.md`, `style1.jpg`, `style2.jpg`
- 생성 예:
  ```
  codex exec --skip-git-repo-check -s workspace-write --enable image_generation \
    "illustration-src/prompts.md 의 공통 스타일 + '<scene-id>' 장면으로 이미지를 생성해 public/illustrations/<scene-id>.png 로 저장" \
    -i illustration-src/style1.jpg illustration-src/style2.jpg < /dev/null
  ```
  `-i` 는 여러 값을 받으므로 반드시 맨 뒤에 둔다. 생성 후 `sips -s format jpeg -s formatOptions 82 x.png --out x.jpg` 로 JPG 변환.
- 생성한 이미지는 반드시 열어서 한국어 오타, 방향이 틀린 화살표, 브랜드 로고, 불필요한 영어 문구가 없는지 확인한다.
- 이미지가 없으면 `src/illustrations/index.tsx` 의 SVG 가 대신 보인다.

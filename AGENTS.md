# 케어넥 마케팅 웹사이트 - AI 코딩 에이전트 인수인계

Claude Code / Codex 등이 이어서 작업할 때 가장 먼저 읽는 문서입니다. (CLAUDE.md 는 이 파일을 가리킵니다)

## 프로젝트 요약
- 방문요양/주간보호/요양원 대상 마케팅 대행사 "케어넥" 사이트. 운영 도메인: https://carenect.kr
- 스택: Hono + TypeScript + Vite, Cloudflare Pages(Workers), D1(SQLite)
- 거의 모든 코드가 `src/index.tsx` 한 파일(약 6,800줄)에 있음. HTML을 템플릿 리터럴로 직접 렌더링함.
- 답변/주석/커밋 메시지는 한국어로 작성.

## 명령어
```bash
npm install
npm run build                      # dist/ 생성 (vite build)
npm run dev:sandbox                # 빌드 후 wrangler pages dev, 포트 3000, 로컬 D1
npm run db:migrate:local           # 로컬 D1 마이그레이션
npx wrangler pages deploy dist --project-name carenect   # 운영 배포
```
- 배포하려면 본인 Cloudflare 계정의 API 토큰이 필요함: `export CLOUDFLARE_API_TOKEN=...` (Pages, D1 편집 권한)
- Cloudflare Workers 런타임이므로 Node 전용 API(fs, path 등) 사용 금지. 정적 파일은 `public/`에 둠.
- Cloudflare Pages 프로젝트명은 `carenect` (wrangler.jsonc 의 name 은 webapp 이지만 배포 시 `--project-name carenect` 를 명시).

## 라우트 지도 (src/index.tsx)
| 경로 | 설명 |
|---|---|
| `/` | 홈 (히어로 -> 자가진단 배너 -> 서비스 -> 상담폼) |
| `/column` | 칼럼 목록. 카드는 HTML에 직접 작성 (`data-page` 1/2로 페이지 구분) |
| `/column/<slug>` | 개별 칼럼. `getColumnPageHTML({slug,id,title,description,category,date,keywords,content})` 호출 |
| `/diagnosis` | 온라인 자가진단 (10문항, 100점 만점, QUESTIONS 배열) |
| `/api/contact` | 무료상담 신청 -> D1 `contacts` + 구글시트 `무료상담` 시트 |
| `/api/diagnosis-lead` | 자가진단 리드 -> D1 `diagnosis_leads` + 구글시트 `자가진단` 시트 (Q1~Q10 점수 포함) |
| `/admin/contacts` | 상담신청 조회. `/admin/*` 는 Basic 인증(아이디 admin, 비밀번호는 Cloudflare secret `ADMIN_PASSWORD`). secret 없으면 503 |
| `/sitemap.xml` | `COLUMNS` 배열로 생성. public/sitemap.xml 은 두지 말 것 (있으면 정적 파일이 우선 서빙됨) |
| `/robots.txt` | 실제로는 public/robots.txt 가 서빙됨 (index.tsx 라우트는 안 쓰임) |

## 칼럼 추가 체크리스트 (자주 하는 작업)
1. `/column/<slug>` 라우트 추가 (기존 칼럼 라우트 복사 후 수정, id 는 겹치지 않게)
2. `/column` 목록의 `columnGrid` 맨 위에 카드 추가 (날짜, 카테고리, 요약)
3. `COLUMNS` 배열(src/index.tsx)에 `{ slug, date, category, title }` 한 줄 추가 (사이트맵·관련 칼럼이 자동 반영)
   - 공유 이미지 생성: `python scripts/make_og_images.py` (public/static/og/<slug>.png)
4. 한 페이지 카드 수가 넘치면 `data-page` 값 조정
5. `npm run build` 후 로컬 확인 -> 커밋 -> 배포

## 구글시트 연동
- `google_apps_script.js` 가 구글 Apps Script 원본임. 이 repo에서 수정해도 반영되지 않음:
  스프레드시트 > 확장 프로그램 > Apps Script 에 붙여넣고 **[배포] > [배포 관리] > 연필 > 새 버전 > 배포** 를 해야 적용됨 (저장만 하면 안 됨).
- 서버는 Cloudflare secret `SHEETS_WEBHOOK_URL` 로 POST (주소를 코드·wrangler.jsonc 에 적지 말 것). `sheet` 필드('무료상담'/'자가진단')로 시트 분기.

## 알려진 이슈 / 개선 후보
- [해결] `/admin/*` 비밀번호 보호 추가. 비밀번호 설정: `npx wrangler pages secret put ADMIN_PASSWORD --project-name carenect`. 로컬 테스트는 `.dev.vars` 에 `ADMIN_PASSWORD=...` (커밋 금지).
- [해결] sitemap: 예전엔 오래된 public/sitemap.xml 이 서빙돼 칼럼 11개 누락 + 없는 주소 2개(404) 포함. 정적 파일 삭제, 라우트를 COLUMNS 기반으로 변경.
- [해결] 구글 Apps Script URL 을 secret `SHEETS_WEBHOOK_URL` 로 이전, 예전 URL 배포는 보관 처리.
- 칼럼 본문이 코드에 인라인으로 들어 있어 파일이 큼. 필요하면 칼럼 데이터를 별도 파일로 분리.

## 작업 규칙
- 변경 후 반드시 `npm run build` 로 빌드 오류 확인.
- 커밋은 작게, 메시지는 `feat:` / `fix:` / `copy:` 접두어 + 한국어 설명.
- 비밀값(.dev.vars, API 토큰)은 절대 커밋 금지.

## 칼럼 페이지 공통 요소 (2026-12 정리)
- 칼럼 목록·사이트맵·관련 칼럼(서버 렌더링, 같은 카테고리 우선)은 모두 `COLUMNS` 배열 하나에서 나옴.
- 모든 칼럼 하단에 자가진단(/diagnosis) 유도 박스가 자동으로 붙음.
- 공유 이미지(og:image)는 `public/static/og/<slug>.png`. 홈은 `public/static/og-image.jpg`.
- 칼럼 id 는 예전 글끼리 겹침(4,5,6). 지금은 id 를 링크나 이미지에 쓰지 않으므로 그대로 둠.
- 목록 카드의 조회수·좋아요 숫자(column-stats)는 고정값임. 새 카드에는 넣지 않음.

## 갱신 예정 칼럼
- `long-term-care-changes-2027` (2026-12-06 발행): 2026-10-30 장기요양위원회 의결 기준. 최종 고시(보통 12월 말~1월) 나오면 3~5등급·인지지원등급 한도액 추가, 시행일·사회복지사 가산·장기근속장려금 세부 기준 확인, 상단 "작성일/기준" 문구 갱신.

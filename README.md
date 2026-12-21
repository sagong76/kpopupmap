# K-Popup Map (kpopupmap.com)

성수 팝업스토어 지도 웹사이트. 한국어·일본어·영어를 지원하고, 구글 시트로 운영합니다.

- **구조**: Astro 정적 사이트 → Cloudflare Pages (무료, 대역폭 무제한)
- **지도**: MapLibre + OpenFreeMap (무료, API 키 불필요)
- **데이터**: 구글 시트 → Apps Script 웹앱 → 빌드 시 반영
- **운영비**: 도메인 비용만 (연 1~2만 원)

---

## 처음 한 번만: 설치 (약 30분)

### 1. 구글 시트 만들기
1. 새 구글 시트를 만들고 탭 이름을 `popups` 로 바꿉니다.
2. `docs/sheet-template.csv` 를 **파일 → 가져오기 → 업로드 → "현재 시트 바꾸기"** 로 불러옵니다.
3. **확장 프로그램 → Apps Script** 를 열고 `apps-script/Code.gs` 내용을 붙여넣은 뒤 저장합니다.
   - 프로젝트 설정(⚙️)에서 "appsscript.json 표시"를 켜고 `apps-script/appsscript.json` 내용도 붙여넣습니다.
4. 시트를 새로고침하면 **🚀 팝업맵** 메뉴가 생깁니다. **⚙️ 처음 설정**을 실행합니다(권한 승인 필요).
5. Apps Script에서 **배포 → 새 배포 → 유형: 웹 앱**, 액세스 권한을 "모든 사용자"로 설정하고 배포합니다.
   - 나오는 `https://script.google.com/macros/s/.../exec` URL을 복사해 둡니다 (= `SHEET_API_URL`).
   - ⚠️ 이 URL로는 `popups` 탭의 내용이 공개됩니다. 공개하면 안 되는 메모는 다른 탭에 적으세요.

### 2. GitHub
이 폴더를 GitHub 저장소(예: `kpopupmap`)에 올립니다.

### 3. Cloudflare (Workers 방식)
1. Cloudflare 대시보드 → **Workers & Pages → Create → Import a repository** → `sagong76/kpopupmap` 선택
2. 설정 화면:
   - Project name: `kpopupmap` (wrangler.jsonc 의 name 과 같아야 함)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy` (기본값 그대로)
   - Preview command: `npx wrangler versions upload` 또는 기본값 그대로
   → **Deploy**
3. 배포 후 프로젝트 → **Settings → Build → Variables and secrets** 에 추가:
   - `SHEET_API_URL` = 1-5에서 복사한 URL
   - `NODE_VERSION` = `22`
4. **Settings → Domains & Routes → Add → Custom domain** 에서 `kpopupmap.com` 연결
5. **Settings → Build → Deploy Hooks** 에서 훅 생성(브랜치 `main`) → URL 복사
6. 시트 메뉴 **⚙️ 배포 훅 URL 등록** 에 붙여넣기
7. (선택) **⚙️ 매일 새벽 자동 배포 켜기**

---

## 매일 하는 일: 팝업 업데이트 (1분)

1. 시트에 팝업 정보를 붙여넣습니다. **필수는 `name_ko`, `start_date`, `address_ko`** 뿐입니다.
2. **🚀 팝업맵 → 사이트에 배포하기** 를 누릅니다.
   - 빈 id, 좌표(주소 → 위경도), 일본어·영어 번역이 자동으로 채워집니다.
   - 오류가 있으면 빨간 칸으로 표시하고 배포를 멈춥니다.
3. 1~3분 뒤 사이트에 반영됩니다.

### 시트 칸 설명

| 칸 | 내용 | 예시 |
|---|---|---|
| id | 페이지 주소(비우면 자동 생성). **한 번 정한 뒤에는 바꾸지 마세요** (검색 노출 유지) | `sensel-market` |
| status | `show` / `hide`(숨김) | |
| sponsored | `y`면 추천(스폰서): 목록 맨 위, 큰 ★ 마커 | |
| region | `seongsu` / `hongdae` / `jongno` | |
| category | 뷰티 · K-pop · 음식·카페 · 패션 · 캐릭터·IP · 라이프스타일 · 기타 | |
| start_date / end_date | `2026-11-20` 또는 `26. 11. 20` | |
| hours | 운영시간 (자유 입력) | `11:00-20:00` |
| address_ko | 주소. 있으면 좌표가 자동으로 채워짐 | `서울 성동구 연무장길 5-9` |
| lat / lng | 좌표 (자동). 주소가 없을 때만 직접 입력 | |
| station_ko/ja/en | 가까운 역·출구 | `성수역 3번 출구 도보 3분` |
| instagram | 계정 또는 URL | `@brand` |
| homepage | 공식 홈페이지 | |
| reservation | `required` 필수 / `optional` 권장 / `walkin` 현장대기 / `none` 자유입장 / `unknown` | |
| foreigner | `yes` 외국인 예약 가능 / `no` 어려움 / `onsite` 현장대기 가능 / `unknown` | |
| reservation_method | `naver` `catchtable` `tabling` `instagram` `website` `onsite` | |
| reservation_url | 예약 링크 | |
| desc_ko/ja/en | 소개 문구 | |
| image_url | 대표 이미지 URL (**사용 허락을 받은 이미지만**) | |
| image_credit | (선택, 직접 추가하는 칸) 이미지 출처. 상세페이지 사진 아래에 표시 | `@brand 공식 인스타그램` |
| hashtags | (선택) X 게시글에 붙일 해시태그. 그룹명 등 | `#SEVENTEEN #セブチ` |
| tags | (선택) 시즌 기획 태그. `xmas` = 크리스마스 페이지에 포함, `no-xmas` = 제외 | `xmas` |
| short_ko | (선택) 지도 이름표. 비우면 배포 때 자동으로 채움 ("가치서울 팝업"→`가치서울`). 고치면 그 값 사용. `short_ja`·`short_en` 칸을 만들면 일본어·영어도 직접 지정 가능 | `신라면` |

> 드롭다운 값 대신 한글(`필수`, `가능`, `네이버` 등)을 써도 인식합니다.

---

## 팝업 이미지 넣기

1. 구글 드라이브에 `kpopupmap 이미지` 폴더를 만들고 **공유 → 일반 액세스: 링크가 있는 모든 사용자(뷰어)** 로 설정 (한 번만)
2. 사진을 그 폴더에 올림 → 사진 우클릭 → **공유 → 링크 복사**
3. 시트 `image_url` 칸에 붙여넣기 → 🚀 배포
- 배포할 때 자동으로 400/800px WebP + 공유용 1200×630 JPG로 변환되어 Cloudflare에서 서비스됩니다 (원본 크기 상관없음, 드라이브에 트래픽 부담 없음).
- 실패하면(공유 설정 오류 등) 그 팝업만 카테고리 아이콘으로 표시되고, Cloudflare 빌드 로그에 `[images] 실패:` 로 이유가 나옵니다.
- 인스타그램 이미지 주소(cdninstagram/fbcdn)는 며칠 뒤 깨지므로 검사 단계에서 막습니다.
- **저작권**: 직접 찍은 사진, 또는 브랜드에 사용 허락을 받은 이미지만 사용하세요.

## 🚻 화장실 표시

- 원본: 공공데이터포털 「공중화장실정보」 CSV (최신 파일에는 좌표가 없음)
- 흐름: `node scripts/build-toilets.mjs import <CSV> docs/toilets-seongsu-import.csv seongsu` → 시트 **toilets** 탭에 가져오기 → 🚀 배포 때 구글 지오코더가 lat/lng 채움 → 빌드가 `?sheet=toilets` 로 읽어 `public/data/toilets.json` 생성
- 도로 중심점처럼 부정확한 좌표는 거부하고 빨간 칸 표시 → 지도에서 위치를 찾아 lat/lng 직접 입력
- 같은 위치의 화장실(서울숲 등)은 마커 1개로 합쳐 목록 표시
- 화장실 데이터가 없으면 🚻 버튼이 숨겨짐. `?wc=1` 로 켠 채 열기
- 갱신: 분기에 한 번 새 CSV로 가져오기 파일을 다시 만들어 toilets 탭 교체
- 뺄 화장실은 `data/toilets-exclude.txt` 에 이름을 한 줄씩 적으면 가져오기 파일에서 자동 제외

## 시즌 기획 (크리스마스·연말 등)

- 주소: `/{lang}/christmas/` — **매년 같은 주소를 재사용**해 검색 노출을 쌓음
- 자동 포함: 이름·소개에 「크리스마스·홀리데이·연말·윈터·겨울·SNOW·クリスマス…」가 있는 팝업
- 직접 포함: 시트 `tags` 칸에 `xmas` / 빼기: `no-xmas`
- 배너: 11/20~1/10 동안 지도 목록·목록 페이지·주말판에 표시
- 새 시즌(발렌타인·벚꽃 등)은 `src/config.ts` 의 `SEASONS` 에 한 줄 추가 + 페이지 파일 1개

## 찜하기 · 나만의 코스 (로그인 없음)

- ♡ 버튼: 지도 카드·지도 목록·팝업 목록 카드·상세페이지. 상단 ♥ 아이콘에 개수 표시
- 지도의 **♥ 버튼**: 찜한 팝업만 보기
- `/{lang}/course/`: 방문 날짜 선택(그날 문 닫는 팝업 분리), 성수역 3번 출구 출발 최단 동선 정렬, 순서 변경, 도보 시간, 구글맵 전체 길찾기, **공유 링크**(`?c=id,id&d=날짜`)
- 저장 위치: 방문자 브라우저 localStorage (서버 저장·개인정보 수집 없음). 다른 기기로 옮길 땐 공유 링크 → [내 찜에 모두 추가]

## 인스타그램 카드뉴스·캡션

- **카드뉴스**: `https://kpopupmap.com/ko/cards/` (운영자용, 검색 비노출) — 이번 주말판(목~일) 또는 다음 주말판 미리보기(월~수) 카드 1080×1350 + 캡션. 배포할 때마다 자동 갱신
- **팝업 1개 캡션**: 시트에서 줄 선택 → **📸 인스타 캡션 만들기** (한국어 + 영어·일본어 한 줄)
- 카드 글꼴: `assets/fonts` Pretendard (SIL Open Font License)

- **크리스마스 카드뉴스**: `/ko/cards/christmas/` (인스타·Threads), `/ja/cards/christmas/` (X, 4장씩 묶음 + 첫 글) — 최신 시트로 자동 생성. 일본어 글꼴 `assets/fonts/NotoSansJP-Bold.ttf` (OFL)

## X(트위터) 일본어 게시글 자동 생성

- **🐦 X 게시글 만들기 (선택한 줄)**: `popups` 탭에서 팝업 줄을 선택(여러 줄 가능) → 메뉴 실행 → 게시글 창에서 [📋 복사] 또는 [X에서 열기]
- **🐦 X 今週末まとめ 스레드 만들기**: 이번 주말 팝업 요약 첫 글 + 팝업별 답글(최대 6개). 목요일에 사용
- 상태에 따라 머리말 자동 변경: 【NEW】【まもなくオープン】【まもなく終了】【本日最終日】
- X 글자 수(280) 넘으면 해시태그 → 역 정보 → 이름 순으로 자동 축소

## 언어별 운영

팝업 정보는 공통이고, 아래는 언어마다 다르게 운영합니다.

| | 한국어 | 일본어 | 영어 |
|---|---|---|---|
| 기획 페이지 | `/ko/weekend/` 이번 주말 (목요일 0시 공개) | `/ja/kpop/` K-POP 모음 (월별 자동) | `/en/this-month/` 이번 달 |
| 카테고리 순서·배지·SNS | `config.ts` → `LANG_PROFILE` | | |
| 가이드 | `src/guides/ko/` | `src/guides/ja/` | `src/guides/en/` |

- **가이드**: 같은 파일 이름 = 같은 글의 번역본(언어 전환 시 서로 연결). 파일 이름이 다르면 그 언어 전용 글.
- **언어별 추천**: 시트 `sponsored` 칸에 `y` = 전체 언어, `ja` / `ko,en` = 해당 언어에서만 추천.
- **주말판**: 목요일 0시 이후 첫 배포 때 공개되므로 **매일 새벽 자동 배포**가 켜져 있어야 합니다. 시트 메뉴 **📬 수요일 주말판 준비 메일 켜기**를 켜면 수요일 오전에 이번 주말 팝업 목록과 빠진 정보를 메일로 받습니다.

## 설정 변경 (`src/config.ts`)

| 항목 | 할 일 |
|---|---|
| `ADSENSE` | 신청할 때 `client`(ca-pub-…) 입력 → 확인 코드·`/ads.txt` 자동 반영. 승인 후 슬롯 ID 입력 → 광고 표시 |
| `CONTACT_EMAIL` | 공식 이메일 (소개·방침·문의 페이지에 표시) |
| `PRIVACY_UPDATED` | 개인정보처리방침을 고친 날짜 |
| `FORMS` | 구글 폼 3종(의견·제보·비즈니스) 링크 입력 |
| `AFFILIATES` | 언어별 제휴 링크 입력 (비어 있으면 숨김) |
| `SOCIAL` | SNS 계정 URL |
| `REGIONS` | 홍대·종로 오픈 시 `active: true` |
| `SEARCH_VERIFY` | 구글 서치콘솔·네이버 서치어드바이저·Bing 소유확인 코드 |
| `CF_ANALYTICS_TOKEN` | Cloudflare Web Analytics (무료) |

## 개발

```bash
npm install
npm run dev      # http://localhost:4321  (data/popups.csv 사용)
npm run build    # dist/ 생성
```

## 주요 주소
- `/ko/` `/ja/` `/en/` : 지도
- `/{lang}/popup/{id}/` : 상세페이지 (구글 이벤트 구조화 데이터 포함)
- `/{lang}/popups/` : 전체 목록 · `/{lang}/category/{key}/` : 카테고리별 · `/{lang}/month/{YYYY-MM}/` : 월별 (검색 유입용, 자동 생성)
- `/{lang}/about/` : 사이트 소개 (애드센스 심사용)
- `/ads.txt` : 애드센스 ID 입력 시 자동 생성
- `/{lang}/guide/` : 안내 페이지 (`src/guides/{lang}/*.md` 파일을 추가하면 자동으로 생성)
- `/data/popups.json` : 앱 연동용 전체 데이터
- `/sitemap-index.xml` : 사이트맵

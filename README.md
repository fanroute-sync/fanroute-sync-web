# Troadie (`fanroute-sync-web`)

부산에서 열리는 K-POP 공연 방문객을 대상으로 공연 전날·당일·다음날의 관광 일정을 추천하고 공유하는 반응형 웹 서비스 **Troadie**의 프론트엔드 저장소입니다.

> **Troadie** = **Trip**(여행) + **Roadie**(투어 스태프), "최애의 공연을 따라 여행한다"는 팬덤 동행 컨셉을 담고 있습니다.

## 배포 주소

- **Frontend (Netlify)**: https://sparkling-alfajores-f44fd5.netlify.app
- **Backend API (Railway)**: `https://fanroute-sync-api-production.up.railway.app/api/v1`

---

## 주요 기능

- **온보딩 & 인증**: Google OAuth 로그인, 닉네임 중복 확인 및 프로필 설정
- **여행 일정 생성**: 부산 도착·출발 일시 입력, 공연 검색·선택, 숙박 정보 및 여행 스타일 설정
- **공연일 템플릿 & AI 루트**: 공연일 추천 일정 템플릿 적용, Gemini 기반 AI 관광 루트 생성
- **일정 조회 & 카카오 지도**: Kakao Maps JavaScript SDK 기반 일정 마커 표시, 텍스트 장소 목록 및 일정 순서 편집
- **장소 검색**: 한국관광공사 TourAPI 기반 부산 관광지·음식점 검색 및 일정 추가/변경
- **커뮤니티 & 채팅**: 정보공유·참고루트·동행모집 게시판 및 STOMP WebSocket 기반 채팅
- **마이페이지**: 저장한 일정, 프로필 수정, 활동 내역 및 AI 사용 현황 확인

---

## 기술 스택

| 구분 | 기술 |
|---|---|
| **Framework** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & UI** | Tailwind CSS 4, Lucide React, Sonner, clsx, tailwind-merge, CVA |
| **State & Data** | TanStack Query, Zustand, React Hook Form, Zod, Axios |
| **Realtime & Push** | `@stomp/stompjs`, Firebase Cloud Messaging |
| **Map & External** | Kakao Maps JavaScript SDK, Google OAuth, Spring Boot REST API |
| **Test & Package** | Vitest, Testing Library, MSW, Playwright, pnpm |

> Gemini API와 한국관광공사 TourAPI는 브라우저에서 직접 호출하지 않고 Spring Boot 백엔드를 통해 연동합니다.

---

## 디렉터리 구조

```text
src/
├── app/                # Next.js App Router 페이지 및 레이아웃
├── components/
│   ├── common/         # 프로젝트 공통 컴포넌트 (Loading, ErrorState 등)
│   ├── layout/         # AppShell, PageHeader, BottomNavigation
│   └── ui/             # 도메인 독립 재사용 UI 컴포넌트
├── features/           # 도메인별 기능 (trip, ai, community, chat, onboarding, mypage, home)
├── lib/
│   ├── api/            # Axios 인스턴스, 응답 검증, 에러 처리
│   ├── auth/           # 인증 상태 가드 및 세션 복구
│   ├── firebase/       # 웹 푸시 클라이언트 및 토큰 동기화
│   ├── kakao-map/      # Kakao Maps JavaScript SDK 동적 로더
│   ├── query/          # TanStack Query 설정
│   └── utils/          # 공통 유틸리티
└── types/              # 공용 타입 정의
```

---

## 시작하기

### 요구 사항

- Node.js (`.nvmrc` 참고)
- pnpm (`pnpm@10.0.0`)

### 설치 및 실행

```bash
pnpm install
pnpm dev
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

### 주요 스크립트

```bash
pnpm dev          # 개발 서버 실행
pnpm lint         # ESLint 검사
pnpm typecheck    # TypeScript 타입 검사
pnpm test         # Vitest 단위 테스트 실행
pnpm test:watch   # Vitest 감시 모드
pnpm test:e2e     # Playwright E2E 테스트 실행
pnpm build        # 프로덕션 빌드
```

---

## 환경변수 설정

로컬 실행 시 `.env.example`을 복사해 `.env.local` 파일을 생성합니다. (`.env.local`은 Git에 커밋하지 않습니다.)

> 환경변수를 설정하지 않으면 fixture 기반 목(Mock) 데모 모드로 동작합니다.

| 변수명 | 필수 여부 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | 실연동 필수 | Spring Boot API Base URL (예: `https://fanroute-sync-api-production.up.railway.app/api/v1`). 채팅 WebSocket URL(`/ws/chat`)도 이 값에서 자동 변환됩니다. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | 실연동 필수 | Google Cloud OAuth 2.0 공개 클라이언트 ID |
| `NEXT_PUBLIC_KAKAO_MAP_APP_KEY` | 지도 사용 시 | Kakao Developers JavaScript 앱 키 |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | 푸시 사용 시 | Firebase 웹 앱 API 키 |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | 푸시 사용 시 | Firebase Auth Domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | 푸시 사용 시 | Firebase Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | 푸시 사용 시 | Firebase Storage Bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | 푸시 사용 시 | Firebase Messaging Sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | 푸시 사용 시 | Firebase App ID |
| `NEXT_PUBLIC_FIREBASE_VAPID_KEY` | 푸시 사용 시 | Firebase Cloud Messaging 웹 푸시 VAPID 키 |

---

## 배포 가이드 (Netlify)

1. **Netlify 환경변수 등록**: `Site configuration → Environment variables`에 위 `NEXT_PUBLIC_*` 변수를 등록합니다.
2. **Google Cloud Console**: OAuth 2.0 클라이언트의 승인된 리디렉션 URI에 아래 주소를 등록합니다.
   - `http://localhost:3000/auth/callback`
   - `https://sparkling-alfajores-f44fd5.netlify.app/auth/callback`
3. **Kakao Developers**: `제품 설정 → 카카오맵` 활성화(`ON`) 및 `플랫폼 → Web` 도메인에 아래 주소를 등록합니다.
   - `http://localhost:3000`
   - `https://sparkling-alfajores-f44fd5.netlify.app`
4. **재배포**: `NEXT_PUBLIC_*` 환경변수는 빌드 시점에 번들에 주입되므로, 변수 변경 후 `Deploys → Trigger deploy → Clear cache and deploy site`로 재배포합니다.

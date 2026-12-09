/// <reference types="vite/client" />

// 등록하지 않은 이름의 import.meta.env 값을 쓰면 타입 오류가 나게 합니다.
// (예: VITE_API_ULR 같은 오타를 npm run build 단계에서 잡아 줌)
interface ViteTypeOptions {
  strictImportMetaEnv: unknown
}

// .env.development / .env.production에 있는 값. 새 환경 변수를 만들면 여기에도 추가합니다.
// .env 파일의 값은 모두 문자열로 들어옵니다 (true도 'true'라는 글자).
interface ImportMetaEnv {
  readonly VITE_API_URL: string // 보통 빈 값: 같은 주소의 /api로 부름 (개발은 Vite 프록시, 배포는 nginx)
  readonly VITE_USE_MOCK?: string // 'true'면 가짜 API(MSW) 사용
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

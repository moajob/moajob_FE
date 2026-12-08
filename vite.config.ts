import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // 개발 서버(5173)가 /api 요청을 로컬 백엔드(8080)로 넘깁니다.
    // 배포에서는 EC2의 nginx가 같은 일을 하므로, 화면 코드는 개발·배포 모두 /api/... 상대 경로로 부릅니다.
    proxy: { '/api': 'http://localhost:8080' },
  },
})

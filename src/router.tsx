import { createBrowserRouter } from 'react-router-dom'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import JobDetailPage from './pages/JobDetailPage'
import JobListPage from './pages/JobListPage'
import Placeholder from './pages/Placeholder'

// 화면 번호는 화면별 데이터 목록 문서와 같습니다.
export const router = createBrowserRouter([
  { path: '/login', element: <Placeholder title="1. 로그인 / 회원가입" /> },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/profile', element: <Placeholder title="2. 내 정보 등록·수정" /> },
      { path: '/jobs', element: <JobListPage /> },
      { path: '/jobs/:id', element: <JobDetailPage /> },
      { path: '/resumes/:id', element: <Placeholder title="5. 이력서 수정 결과" /> },
      { path: '/portfolio', element: <Placeholder title="6. 포트폴리오 피드백" /> },
      { path: '/saved', element: <Placeholder title="7. 관심 공고 관리" /> },
      { path: '/settings/notifications', element: <Placeholder title="8. 알림 설정" /> },
      { path: '/companies', element: <Placeholder title="9. 희망 기업 맞춤 설계" /> },
    ],
  },
])

import { createBrowserRouter } from 'react-router-dom'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import CompaniesPage from './pages/CompaniesPage'
import CompanyPlanPage from './pages/CompanyPlanPage'
import DashboardPage from './pages/DashboardPage'
import JobDetailPage from './pages/JobDetailPage'
import JobListPage from './pages/JobListPage'
import LoginPage from './pages/LoginPage'
import NotificationSettingsPage from './pages/NotificationSettingsPage'
import PortfolioPage from './pages/PortfolioPage'
import PortfolioReviewPage from './pages/PortfolioReviewPage'
import ProfilePage from './pages/ProfilePage'
import ResumeTailorPage from './pages/ResumeTailorPage'
import SavedJobsPage from './pages/SavedJobsPage'
import TailoringResultPage from './pages/TailoringResultPage'

// 화면 번호는 화면별 데이터 목록 문서와 같습니다.
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    // 로그인 화면 말고는 모두 로그인이 필요합니다.
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/jobs', element: <JobListPage /> },
      { path: '/jobs/:id', element: <JobDetailPage /> },
      // 마감 알림 메일의 "이력서 수정" 버튼이 /resumes/tailor?jobId=...로 연결됩니다 (주소를 바꾸면 BE에 알림).
      // 정적 경로라 /resumes/:id보다 먼저 잡힙니다.
      { path: '/resumes/tailor', element: <ResumeTailorPage /> },
      { path: '/resumes/:id', element: <TailoringResultPage /> },
      { path: '/portfolio', element: <PortfolioPage /> },
      { path: '/portfolio/reviews/:id', element: <PortfolioReviewPage /> },
      { path: '/saved', element: <SavedJobsPage /> },
      // 마감 알림 메일의 "설정" 링크도 이 주소입니다.
      { path: '/settings/notifications', element: <NotificationSettingsPage /> },
      { path: '/companies', element: <CompaniesPage /> },
      { path: '/companies/plans/:id', element: <CompanyPlanPage /> },
    ],
  },
])

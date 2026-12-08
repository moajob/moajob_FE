import axios from 'axios'

// 모든 API 요청이 이 인스턴스를 거쳐 갑니다.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 60_000, // LLM 응답이 오래 걸릴 수 있어 넉넉하게
})

// 로그인 후 저장한 토큰을 요청마다 자동으로 붙입니다.
// TODO(로그인 방식 확정 후): 자체 JWT면 그대로 두고, Cognito면 Amplify 등에서 토큰을 꺼내도록 바꾸기
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// TODO(로그인 방식 확정 후): 401(로그인 만료) 처리를 여기에 추가합니다.
// 주의할 점
// - 로그인 요청 자체의 401(비밀번호 틀림)은 제외해야 로그인 화면에 에러 문구를 보여 줄 수 있습니다.
// - window.location.href 대신 router.navigate('/login')을 쓰면 페이지가 새로 고쳐지지 않습니다.
// - 토큰 재발급(refresh token)을 쓸지에 따라 처리 방식이 달라집니다.

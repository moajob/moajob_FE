import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { hasToken, login, saveToken, signup } from '../api/auth'
import { getApiError } from '../api/errors'
import Logo from '../components/Logo'
import type { Credentials } from '../types/auth'

type Mode = 'login' | 'signup'

// 회원가입 규칙 (백엔드 문서 F-01과 같게). 로그인 때는 검사하지 않습니다.
const NICKNAME_MIN = 2
const NICKNAME_MAX = 20
const PASSWORD_RULE = /^[\x21-\x7E]{8,64}$/ // 공백 없는 영문·숫자·특수문자 8~64자

// 로그인 뒤 돌아갈 주소. 다른 사이트로 보내지 않게 이 사이트 안의 주소만 받습니다.
function safeNext(next: string | null) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/'
}

function validateSignup({ nickname, password }: Credentials): string | null {
  const length = nickname.trim().length
  if (length < NICKNAME_MIN || length > NICKNAME_MAX) return `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 정해 주세요.`
  if (!PASSWORD_RULE.test(password)) return '비밀번호는 공백 없이 영문·숫자·특수문자로 8~64자를 입력해 주세요.'
  return null
}

function errorMessage(error: unknown): string {
  const apiError = getApiError(error)
  switch (apiError?.code) {
    case 'INVALID_CREDENTIALS':
      return '닉네임 또는 비밀번호가 맞지 않아요.'
    case 'DUPLICATE_NICKNAME':
      return '이미 쓰는 닉네임이에요. 다른 닉네임을 정해 주세요.'
    case 'INVALID_REQUEST':
      return apiError.message ?? '입력한 내용을 다시 확인해 주세요.'
    default:
      return '지금은 처리할 수 없어요. 잠시 후 다시 시도해 주세요.'
  }
}

// 1. 로그인 / 회원가입 (F-01)
export default function LoginPage() {
  const [searchParams] = useSearchParams()
  const next = safeNext(searchParams.get('next'))
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [mode, setMode] = useState<Mode>('login')
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const nicknameId = useId()
  const passwordId = useId()
  const hintId = useId()
  const errorId = useId()

  const mutation = useMutation({
    // 회원가입이면 가입한 뒤 같은 값으로 바로 로그인합니다.
    mutationFn: async (input: Credentials) => {
      if (mode === 'signup') await signup(input)
      return login(input)
    },
    onSuccess: (result) => {
      saveToken(result.accessToken)
      queryClient.clear() // 이전 사용자의 데이터가 남지 않게
      navigate(next, { replace: true })
    },
    onError: (error) => setFormError(errorMessage(error)),
  })

  // 이미 로그인했으면 로그인 화면을 보여 줄 필요가 없습니다.
  if (hasToken() && !mutation.isPending && !mutation.isSuccess) return <Navigate to={next} replace />

  function changeMode(nextMode: Mode) {
    setMode(nextMode)
    setFormError(null)
    mutation.reset()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return
    const input = { nickname: nickname.trim(), password }
    if (!input.nickname || !input.password) {
      setFormError('닉네임과 비밀번호를 모두 입력해 주세요.')
      return
    }
    if (mode === 'signup') {
      const invalid = validateSignup(input)
      if (invalid) {
        setFormError(invalid)
        return
      }
    }
    setFormError(null)
    mutation.mutate(input)
  }

  const isSignup = mode === 'signup'
  const pending = mutation.isPending
  const inputClass =
    'h-12 w-full rounded-control border border-line bg-white px-4 text-[15px] text-ink placeholder:text-ink-faint hover:border-line-strong focus:border-primary disabled:bg-surface'

  return (
    <div className="flex min-h-screen flex-col items-center bg-surface px-5 py-16">
      <Logo />
      <main className="mt-10 w-full max-w-[400px] rounded-panel border border-line bg-white p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-1 rounded-control bg-fill p-1" role="group" aria-label="로그인 또는 회원가입">
          {(['login', 'signup'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => changeMode(m)}
              aria-pressed={mode === m}
              disabled={pending}
              className={`h-11 rounded-[10px] text-[15px] font-medium ${
                mode === m ? 'bg-white font-bold text-ink shadow-[0_1px_3px_rgba(0,0,0,0.08)]' : 'text-ink-sub hover:text-ink'
              }`}
            >
              {m === 'login' ? '로그인' : '회원가입'}
            </button>
          ))}
        </div>

        <h1 className="mt-7 text-[22px] font-bold">{isSignup ? '모아잡을 시작해요' : '다시 만나서 반가워요'}</h1>
        <p className="mt-1.5 text-[15px] text-ink-sub">
          {isSignup ? '닉네임과 비밀번호만 있으면 가입할 수 있어요.' : '닉네임과 비밀번호로 로그인해 주세요.'}
        </p>

        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={nicknameId} className="text-[14px] font-medium text-ink-700">
              닉네임
            </label>
            <input
              id={nicknameId}
              name="nickname"
              type="text"
              autoComplete="username"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={isSignup ? NICKNAME_MAX : undefined}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              disabled={pending}
              aria-invalid={formError ? true : undefined}
              aria-describedby={formError ? errorId : undefined}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={passwordId} className="text-[14px] font-medium text-ink-700">
              비밀번호
            </label>
            <input
              id={passwordId}
              name="password"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              maxLength={isSignup ? 64 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={pending}
              aria-invalid={formError ? true : undefined}
              aria-describedby={[isSignup ? hintId : '', formError ? errorId : ''].filter(Boolean).join(' ') || undefined}
              className={inputClass}
            />
            {isSignup && (
              <p id={hintId} className="text-[13px] text-ink-muted">
                공백 없이 영문·숫자·특수문자로 8~64자
              </p>
            )}
          </div>

          {formError && (
            <p id={errorId} role="alert" className="rounded-control bg-urgent-soft px-4 py-3 text-[14px] text-urgent">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 h-12 rounded-control bg-primary text-[15px] font-bold text-white hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (isSignup ? '가입하는 중…' : '로그인하는 중…') : isSignup ? '가입하고 시작하기' : '로그인'}
          </button>
        </form>
      </main>
    </div>
  )
}

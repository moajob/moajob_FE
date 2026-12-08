import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId, useState, type FormEvent } from 'react'
import { getApiError } from '../api/errors'
import { getMe, getProfile, updateProfile } from '../api/profile'
import DocumentCard from '../components/DocumentCard'
import { ErrorView } from '../components/StateViews'
import TagInput from '../components/TagInput'
import type { Profile } from '../types/profile'

const YEARS_MAX = 50

// 2. 내 정보 등록·수정 (F-01)
export default function ProfilePage() {
  const me = useQuery({ queryKey: ['me'], queryFn: getMe, staleTime: Infinity })
  const profile = useQuery({ queryKey: ['profile'], queryFn: getProfile })

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="text-[28px] font-bold">내 정보</h1>
      <p className="mt-1.5 text-[15px] text-ink-sub">
        {me.data ? `${me.data.nickname}님, ` : ''}여기 적은 기술과 희망 조건으로 공고 적합도를 계산해요.
      </p>

      <div className="mt-8 flex flex-col gap-6">
        {profile.isError ? (
          <ErrorView message="내 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => profile.refetch()} />
        ) : profile.isPending ? (
          <ProfileSkeleton />
        ) : (
          <ProfileForm initial={profile.data} />
        )}

        <DocumentCard
          kind="resume"
          title="내 이력서"
          description="올려 두면 이력서 맞춤 수정과 희망 기업 준비 계획에 자동으로 쓰여요. 원본 파일은 저장하지 않고 글만 뽑아 둬요."
        />
        <DocumentCard
          kind="portfolio"
          title="내 포트폴리오"
          description="올려 두면 포트폴리오 피드백과 희망 기업 준비 계획에 자동으로 쓰여요. 원본 파일은 저장하지 않고 글만 뽑아 둬요."
        />
      </div>
    </div>
  )
}

function sameProfile(a: Profile, b: Profile) {
  // 필드별로 비교 (객체 통째 JSON 비교는 키 순서에 따라 결과가 달라짐)
  const same = (x: string[], y: string[]) => x.join('\u0000') === y.join('\u0000')
  return a.years === b.years && same(a.skills, b.skills) && same(a.desiredRoles, b.desiredRoles) && same(a.locations, b.locations)
}

function ProfileForm({ initial }: { initial: Profile }) {
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(initial) // 서버에 저장된 값
  const [skills, setSkills] = useState(initial.skills)
  const [desiredRoles, setDesiredRoles] = useState(initial.desiredRoles)
  const [locations, setLocations] = useState(initial.locations)
  const [yearsText, setYearsText] = useState(String(initial.years))
  const [status, setStatus] = useState<{ type: 'error' | 'done'; text: string } | null>(null)

  const headingId = useId()
  const yearsId = useId()
  const yearsHintId = useId()

  const years = Number(yearsText)
  const yearsValid = yearsText.trim() !== '' && Number.isInteger(years) && years >= 0 && years <= YEARS_MAX
  const isNewcomer = yearsValid && years === 0
  const current: Profile = { skills, years: yearsValid ? years : saved.years, desiredRoles, locations }
  const dirty = !sameProfile(current, saved) || (!yearsValid && yearsText !== String(saved.years))

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (result) => {
      // 서버가 공백·중복을 정리한 값으로 화면을 맞춥니다
      setSaved(result)
      setSkills(result.skills)
      setDesiredRoles(result.desiredRoles)
      setLocations(result.locations)
      setYearsText(String(result.years))
      queryClient.setQueryData(['profile'], result)
      // 적합도가 프로필 기준이라 추천·대시보드를 새로 받습니다
      queryClient.invalidateQueries({ queryKey: ['recommendations'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['job'] })
      setStatus({ type: 'done', text: '저장했어요. 맞춤 공고 적합도에 바로 반영돼요.' })
    },
    onError: (error) => {
      const apiError = getApiError(error)
      setStatus({
        type: 'error',
        text:
          apiError?.code === 'INVALID_REQUEST' && apiError.message
            ? apiError.message
            : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
      })
    },
  })

  const pending = mutation.isPending

  function edit<T>(setter: (v: T) => void) {
    return (value: T) => {
      setter(value)
      setStatus(null)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!yearsValid) {
      setStatus({ type: 'error', text: `경력은 0~${YEARS_MAX} 사이의 정수로 적어 주세요.` })
      return
    }
    mutation.mutate(current)
  }

  return (
    <form
      aria-labelledby={headingId}
      onSubmit={handleSubmit}
      className="flex flex-col gap-7 rounded-panel border border-line bg-white p-6 sm:p-8"
      noValidate
    >
      <div>
        <h2 id={headingId} className="text-lg font-bold">
          프로필
        </h2>
        <p className="mt-1 text-[14px] text-ink-sub">기술 표기가 달라도(react, 리액트) AI가 맞춰 비교하니 편하게 적어 주세요.</p>
      </div>

      <TagInput
        label="기술 스택"
        values={skills}
        onChange={edit(setSkills)}
        placeholder="예: React, Java, Spring Boot"
        hint="써 본 기술을 하나씩 넣어 주세요. Enter로 추가해요."
        disabled={pending}
      />

      <div className="flex flex-col gap-2">
        <label htmlFor={yearsId} className="text-[15px] font-bold text-ink">
          경력
        </label>
        <p id={yearsHintId} className="-mt-1 text-[13px] text-ink-muted">
          일한 햇수를 적어 주세요. 신입은 0이에요.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <input
              id={yearsId}
              type="number"
              inputMode="numeric"
              min={0}
              max={YEARS_MAX}
              step={1}
              value={yearsText}
              onChange={(e) => {
                setYearsText(e.target.value)
                setStatus(null)
              }}
              disabled={pending}
              aria-invalid={!yearsValid ? true : undefined}
              aria-describedby={yearsHintId}
              className="h-12 w-24 rounded-control border border-line bg-white px-4 text-[15px] hover:border-line-strong focus:border-primary disabled:bg-surface"
            />
            <span className="text-[15px] text-ink-sub">년</span>
          </div>
          {isNewcomer && (
            <span className="rounded-badge bg-primary-soft px-2.5 py-1 text-[13px] font-medium text-primary-strong">신입</span>
          )}
        </div>
      </div>

      <TagInput
        label="희망 직무"
        values={desiredRoles}
        onChange={edit(setDesiredRoles)}
        placeholder="예: 프론트엔드, 백엔드"
        disabled={pending}
      />

      <TagInput
        label="희망 지역"
        values={locations}
        onChange={edit(setLocations)}
        placeholder="예: 서울, 경기, 원격"
        disabled={pending}
      />

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-fill pt-6">
        {status && (
          <p
            role={status.type === 'error' ? 'alert' : 'status'}
            className={`mr-auto text-[14px] ${status.type === 'error' ? 'text-urgent' : 'text-ink-sub'}`}
          >
            {status.text}
          </p>
        )}
        <button
          type="submit"
          disabled={!dirty || pending}
          className="h-12 rounded-control bg-primary px-6 text-[15px] font-bold text-white hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? '저장하는 중…' : '저장하기'}
        </button>
      </div>
    </form>
  )
}

function ProfileSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6 rounded-panel border border-line p-8" aria-busy="true" aria-label="내 정보를 불러오는 중">
      <div className="h-6 w-24 rounded bg-fill" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className="h-4 w-20 rounded bg-fill" />
          <div className="h-12 w-full rounded-control bg-fill" />
        </div>
      ))}
    </div>
  )
}

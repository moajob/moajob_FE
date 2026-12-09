import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId, useRef, useState, type ChangeEvent } from 'react'
import { getApiError } from '../api/errors'
import { deleteDocument, getDocument, uploadDocument } from '../api/profile'
import type { DocumentKind } from '../types/profile'
import Icon from './Icon'

// 서버가 받는 형식과 크기 (백엔드 문서 "파일 업로드")
const ACCEPT = '.pdf,.docx,.hwp,.txt,.md'
const ALLOWED = ['pdf', 'docx', 'hwp', 'txt', 'md']
const MAX_BYTES = 10 * 1024 * 1024

const numberFormat = new Intl.NumberFormat('ko-KR')

// 올리기 전에 브라우저에서 먼저 걸러 냅니다. 통과하면 null
function checkFile(file: File): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED.includes(ext)) return 'PDF, Word(.docx), 한글(.hwp), .txt, .md 파일만 올릴 수 있어요.'
  if (file.size === 0) return '빈 파일이에요. 내용이 있는 파일을 골라 주세요.'
  if (file.size > MAX_BYTES) return '10MB 이하 파일만 올릴 수 있어요.'
  return null
}

function uploadErrorMessage(error: unknown) {
  const apiError = getApiError(error)
  // 스캔한 PDF, 암호 걸린 파일 등은 서버 문구를 그대로 보여 줍니다
  if (apiError?.code === 'INVALID_REQUEST' && apiError.message) return apiError.message
  if (apiError?.code === 'AI_SERVER_ERROR') return '파일에서 글을 뽑지 못했어요. 잠시 후 다시 올려 주세요.'
  return '파일을 올리지 못했어요. 잠시 후 다시 시도해 주세요.'
}

interface Props {
  kind: DocumentKind
  title: string
  description: string
}

// 내 이력서 / 내 포트폴리오 파일 카드. 회원당 하나씩이고, 다시 올리면 바꿔 끼웁니다.
export default function DocumentCard({ kind, title, description }: Props) {
  const queryClient = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ type: 'error' | 'done'; text: string } | null>(null)
  const headingId = useId()

  const query = useQuery({ queryKey: ['document', kind], queryFn: () => getDocument(kind) })

  const upload = useMutation({
    mutationFn: (file: File) => uploadDocument(kind, file),
    onSuccess: (doc) => {
      queryClient.setQueryData(['document', kind], doc)
      setMessage({ type: 'done', text: `${doc.filename}을(를) 올렸어요.` })
    },
    onError: (error) => setMessage({ type: 'error', text: uploadErrorMessage(error) }),
  })

  const remove = useMutation({
    mutationFn: () => deleteDocument(kind),
    onSuccess: () => {
      queryClient.setQueryData(['document', kind], null)
      setMessage({ type: 'done', text: '파일을 지웠어요.' })
    },
    onError: () => setMessage({ type: 'error', text: '파일을 지우지 못했어요. 잠시 후 다시 시도해 주세요.' }),
  })

  const busy = upload.isPending || remove.isPending

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // 같은 파일을 다시 골라도 change가 일어나게
    if (!file) return
    const invalid = checkFile(file)
    if (invalid) {
      setMessage({ type: 'error', text: invalid })
      return
    }
    setMessage(null)
    upload.mutate(file)
  }

  function handleDelete() {
    if (!window.confirm(`올려 둔 ${title} 파일을 지울까요? 뽑아 둔 글도 함께 지워져요.`)) return
    setMessage(null)
    remove.mutate()
  }

  const doc = query.data
  const pickButtonClass =
    'h-11 rounded-control px-4 text-[15px] font-medium disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <section aria-labelledby={headingId} className="rounded-panel border border-line bg-white p-6 sm:p-8">
      <h2 id={headingId} className="text-lg font-bold">
        {title}
      </h2>
      <p className="mt-1 text-[14px] text-ink-sub">{description}</p>

      <input ref={inputRef} type="file" accept={ACCEPT} onChange={handleFile} className="sr-only" tabIndex={-1} aria-hidden="true" />

      <div className="mt-5">
        {query.isPending ? (
          <div className="h-[76px] animate-pulse rounded-card bg-fill" aria-busy="true" aria-label={`${title} 불러오는 중`} />
        ) : query.isError ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-surface px-5 py-4">
            <p className="text-[14px] text-ink-sub">파일 정보를 불러오지 못했어요.</p>
            <button type="button" onClick={() => query.refetch()} className={`${pickButtonClass} border border-line bg-white text-ink-700`}>
              다시 시도
            </button>
          </div>
        ) : upload.isPending ? (
          <p role="status" className="flex items-center gap-3 rounded-card bg-primary-soft px-5 py-4 text-[14px] text-primary-strong">
            <span className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden="true" />
            파일에서 글을 뽑는 중이에요… 잠시만 기다려 주세요.
          </p>
        ) : doc ? (
          <div className="rounded-card bg-surface px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold text-ink">{doc.filename}</p>
                <p className="mt-0.5 text-[13px] text-ink-muted">
                  {numberFormat.format(doc.chars)}자 · {doc.uploadedAt} 올림
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={busy}
                  className={`${pickButtonClass} border border-line bg-white text-ink-700 hover:border-line-strong`}
                >
                  다시 올리기
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={busy}
                  className={`${pickButtonClass} text-ink-sub hover:bg-fill hover:text-ink`}
                >
                  {remove.isPending ? '지우는 중…' : '삭제'}
                </button>
              </div>
            </div>
            {doc.truncated && (
              <p className="mt-3 rounded-badge bg-urgent-soft px-3 py-2 text-[13px] text-urgent">
                글이 길어서 앞의 30,000자만 저장했어요. 중요한 내용이 앞쪽에 오도록 정리하면 좋아요.
              </p>
            )}
            <details className="group mt-3">
              <summary className="flex h-11 cursor-pointer list-none items-center gap-1.5 text-[14px] font-medium text-ink-sub hover:text-ink">
                <Icon name="chevronDown" size={18} className="-rotate-90 transition-transform group-open:rotate-0" />
                뽑은 글 보기 (AI가 읽는 내용)
              </summary>
              <pre className="mt-1 max-h-72 overflow-auto rounded-control border border-line bg-white p-4 font-sans text-[14px] leading-[1.7] whitespace-pre-wrap text-ink-700">
                {doc.text || '(뽑은 글이 없어요)'}
              </pre>
            </details>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-dashed border-line-strong px-5 py-4">
            <div>
              <p className="text-[15px] text-ink-700">아직 올린 파일이 없어요.</p>
              <p className="mt-0.5 text-[13px] text-ink-muted">PDF · Word(.docx) · 한글(.hwp) · .txt · .md, 10MB 이하</p>
            </div>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className={`${pickButtonClass} bg-primary font-bold text-white hover:bg-primary-strong`}
            >
              파일 고르기
            </button>
          </div>
        )}
      </div>

      {message && (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={`mt-3 text-[14px] ${message.type === 'error' ? 'text-urgent' : 'text-ink-sub'}`}
        >
          {message.text}
        </p>
      )}
    </section>
  )
}

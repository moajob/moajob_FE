import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { saveJob, unsaveJob } from '../api/interests'

// 공고 카드·상세의 관심 공고 저장 버튼.
// 누르면 바로 바뀐 모양을 보여 주고(낙관적 업데이트), 실패하면 원래대로 되돌립니다.
export function useSaveJob(jobId: string, savedFromServer: boolean) {
  const queryClient = useQueryClient()
  const [override, setOverride] = useState<boolean | null>(null)
  const [failed, setFailed] = useState(false)

  const mutation = useMutation({
    mutationFn: async (next: boolean) => {
      if (next) await saveJob(jobId)
      else await unsaveJob(jobId)
    },
    onMutate: (next) => {
      setOverride(next)
      setFailed(false)
    },
    onSuccess: async () => {
      // 저장 여부가 들어 있는 목록을 모두 새로 받고, 받은 뒤에 임시 값을 지웁니다 (깜빡임 방지)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['interests'] }),
        queryClient.invalidateQueries({ queryKey: ['recommendations'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['job', jobId] }),
      ])
      setOverride(null)
    },
    onError: () => {
      setOverride(null)
      setFailed(true)
    },
  })

  const saved = override ?? savedFromServer
  return {
    saved,
    pending: mutation.isPending,
    failed,
    toggle: () => {
      if (!mutation.isPending) mutation.mutate(!saved)
    },
  }
}

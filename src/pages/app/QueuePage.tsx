import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTeleStore } from '@/stores/tele'
import { useUiStore } from '@/stores/ui'
import { queueOrdered, waitMinutes } from '@/data/query'
import type { QueueEntry } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import QueueItem from '@/components/telemed/QueueItem'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { formatDuration } from '@/lib/format'

export default function QueuePage() {
  const { t } = useTranslation()
  usePageTitle(t('queue.title'))
  const navigate = useNavigate()
  const queue = useTeleStore((s) => s.queue)
  const callNext = useTeleStore((s) => s.callNext)
  const notify = useUiStore((s) => s.notifySuccess)

  // Re-render every 30s so the wait timers stay current.
  const [, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 30000)
    return () => clearInterval(id)
  }, [])

  const ordered = queueOrdered(queue)
  const avgWait = ordered.length
    ? Math.round(ordered.reduce((s, q) => s + waitMinutes(q.enteredAt), 0) / ordered.length)
    : 0
  const priorityCount = ordered.filter((q) => q.priority === 'priority').length

  function call(entry: QueueEntry) {
    callNext(entry.id)
    notify(t('queue.calling'))
    navigate(`/app/consulta/${entry.consultId}`)
  }

  function handleCallNext() {
    const entry = callNext()
    if (!entry) return
    notify(t('queue.calling'))
    navigate(`/app/consulta/${entry.consultId}`)
  }

  return (
    <>
      <PageHeader
        title={t('queue.title')}
        subtitle={t('queue.subtitle')}
        action={
          ordered.length > 0 ? (
            <button
              type="button"
              onClick={handleCallNext}
              className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="video" size={16} /> {t('queue.callNext')}
            </button>
          ) : undefined
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('queue.stats.waiting')}</p>
          <p className="mt-2 text-2xl font-bold text-heading">{ordered.length}</p>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('queue.stats.avgWait')}</p>
          <p className="mt-2 text-2xl font-bold text-heading">{formatDuration(avgWait)}</p>
        </div>
        <div className="surface-card rounded-2xl border p-5">
          <p className="text-sm text-muted">{t('queue.stats.priority')}</p>
          <p className="mt-2 text-2xl font-bold text-heading">{priorityCount}</p>
        </div>
      </div>

      {ordered.length === 0 ? (
        <EmptyState icon="check-circle" title={t('queue.empty')} description={t('queue.emptyDesc')} />
      ) : (
        <div className="space-y-3">
          {ordered.map((entry, i) => (
            <QueueItem key={entry.id} entry={entry} position={i + 1} onCall={call} />
          ))}
        </div>
      )}
    </>
  )
}

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTeleStore } from '@/stores/tele'
import { useUiStore } from '@/stores/ui'
import { todayConsults, isThisWeek, filterConsults } from '@/data/query'
import { patientById } from '@/data/mock'
import type { Consult, ConsultStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import ConsultRow from '@/components/telemed/ConsultRow'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const STATUSES: ConsultStatus[] = ['scheduled', 'waiting', 'in_progress', 'completed', 'cancelled']

export default function AgendaPage() {
  const { t } = useTranslation()
  usePageTitle(t('agenda.title'))
  const navigate = useNavigate()
  const consults = useTeleStore((s) => s.consults)
  const startConsult = useTeleStore((s) => s.startConsult)
  const filters = useTeleStore((s) => s.consultFilters)
  const setFilters = useTeleStore((s) => s.setConsultFilters)
  const notify = useUiStore((s) => s.notifySuccess)

  const [view, setView] = useState<'today' | 'week'>('today')
  const [query, setQuery] = useState('')

  const base = useMemo(() => {
    const list = view === 'today' ? todayConsults(consults) : consults.filter((c) => isThisWeek(c.datetime))
    return [...list].sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
  }, [consults, view])

  const rows = useMemo(
    () => filterConsults(base, { query, status: filters.status, type: filters.type }, (id) => patientById(id)?.name ?? ''),
    [base, query, filters]
  )

  function handleEnter(c: Consult) {
    if (c.status === 'scheduled' || c.status === 'waiting') {
      startConsult(c.id)
      notify(t('agenda.started'))
    }
    navigate(`/app/consulta/${c.id}`)
  }

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader title={t('agenda.title')} subtitle={t('agenda.subtitle')} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-themed p-1">
          {(['today', 'week'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                view === v ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t(`agenda.views.${v}`)}
            </button>
          ))}
        </div>

        <div className="relative ml-auto w-full max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('agenda.searchPlaceholder')}
            className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
        <select value={filters.status} onChange={(e) => setFilters({ status: e.target.value })} className={selectCls}>
          <option value="">{t('agenda.filters.allStatuses')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{t(`consults.statuses.${s}`)}</option>
          ))}
        </select>
        <select value={filters.type} onChange={(e) => setFilters({ type: e.target.value })} className={selectCls}>
          <option value="">{t('agenda.filters.allTypes')}</option>
          <option value="video">{t('consults.types.video')}</option>
          <option value="return">{t('consults.types.return')}</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="calendar" title={t('agenda.empty')} description={t('agenda.emptyDesc')} />
      ) : (
        <div className="space-y-3">
          {rows.map((c) => (
            <ConsultRow key={c.id} consult={c} onEnter={handleEnter} />
          ))}
        </div>
      )}
    </>
  )
}

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTeleStore } from '@/stores/tele'
import { useAuthStore } from '@/stores/auth'
import { patientById } from '@/data/mock'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import PrescriptionItem from '@/components/telemed/PrescriptionItem'
import PrescriptionModal from '@/components/telemed/PrescriptionModal'

export default function PrescriptionsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('prescriptions.title'))
  const prescriptions = useTeleStore((s) => s.prescriptions)
  const patients = useTeleStore((s) => s.patients)
  const user = useAuthStore((s) => s.user)

  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const [modalPatient, setModalPatient] = useState<number>(patients[0]?.id ?? 1)
  const [modalOpen, setModalOpen] = useState(false)

  const sorted = useMemo(
    () => [...prescriptions].sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [prescriptions]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sorted
    return sorted.filter((p) => {
      const name = patientById(p.patientId)?.name.toLowerCase() ?? ''
      return name.includes(q) || p.validationCode.toLowerCase().includes(q) || p.drugs.some((d) => d.name.toLowerCase().includes(q))
    })
  }, [sorted, query])

  const active = selected ?? filtered[0]?.id ?? null
  const activeRx = filtered.find((p) => p.id === active)

  return (
    <>
      <PageHeader
        title={t('prescriptions.title')}
        subtitle={t('prescriptions.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('prescriptions.new')}
          </button>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState icon="pill" title={t('prescriptions.empty')} description={t('prescriptions.emptyDesc')} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <div className="surface-card rounded-2xl border p-4">
            <div className="relative mb-3">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                <IconBase name="search" size={16} />
              </span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('prescriptions.searchPlaceholder')}
                className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
              />
            </div>
            <ul className="max-h-[560px] space-y-1 overflow-y-auto no-scrollbar">
              {filtered.map((p) => {
                const patient = patientById(p.patientId)
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(p.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                        p.id === active ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      <Avatar src={patient?.photo} name={patient?.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-heading">{patient?.name ?? '—'}</p>
                        <p className="truncate text-xs text-muted">
                          {p.drugs.length === 1 ? p.drugs[0].name : t('prescriptions.drugCount', { count: p.drugs.length })}
                        </p>
                      </div>
                      <span className="text-xs text-muted">{formatDate(p.date, i18n.language)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div>
            {activeRx ? (
              <PrescriptionItem prescription={activeRx} />
            ) : (
              <EmptyState icon="pill" title={t('prescriptions.selectPrompt')} />
            )}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-themed p-4">
        <label className="text-sm font-medium text-body">{t('prescriptions.forPatient')}</label>
        <select
          value={modalPatient}
          onChange={(e) => setModalPatient(Number(e.target.value))}
          className="h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card"
        >
          {patients.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <PrescriptionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        patientId={modalPatient}
        doctorId={user?.id ?? 1}
        consultId={null}
      />
    </>
  )
}

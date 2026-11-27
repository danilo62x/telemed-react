import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTeleStore } from '@/stores/tele'
import { filterPatients, patientHistory } from '@/data/query'
import { doctorById } from '@/data/mock'
import { age, formatDateTime, formatDuration } from '@/lib/format'
import type { Patient } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import PatientTable from '@/components/telemed/PatientTable'
import Drawer from '@/components/ui/Drawer'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import { ConsultStatusPill, ConsultTypePill } from '@/components/telemed/StatusPill'

export default function PatientsPage() {
  const { t } = useTranslation()
  usePageTitle(t('patients.title'))
  const patients = useTeleStore((s) => s.patients)
  const consults = useTeleStore((s) => s.consults)

  const [query, setQuery] = useState('')
  const [sex, setSex] = useState('')
  const [city, setCity] = useState('')
  const [selected, setSelected] = useState<Patient | null>(null)

  const cities = useMemo(() => Array.from(new Set(patients.map((p) => p.city))).sort(), [patients])

  const rows = useMemo(() => filterPatients(patients, { query, sex, city }), [patients, query, sex, city])

  const history = selected ? patientHistory(consults, selected.id) : []

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader title={t('patients.title')} subtitle={t('patients.subtitle')} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('patients.searchPlaceholder')}
            className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
          />
        </div>
        <select value={sex} onChange={(e) => setSex(e.target.value)} className={selectCls}>
          <option value="">{t('patients.filters.allSexes')}</option>
          <option value="female">{t('patients.sexes.female')}</option>
          <option value="male">{t('patients.sexes.male')}</option>
        </select>
        <select value={city} onChange={(e) => setCity(e.target.value)} className={selectCls}>
          <option value="">{t('patients.filters.allCities')}</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <PatientTable patients={rows} onSelect={setSelected} />

      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={t('patients.historyTitle')} width="max-w-lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar src={selected.photo} name={selected.name} size="lg" />
              <div>
                <h3 className="text-lg font-semibold text-heading">{selected.name}</h3>
                <p className="text-sm text-muted">
                  {t('patients.ageYears', { count: age(selected.birthdate) })} · {t(`patients.sexes.${selected.sex}`)}
                </p>
                <p className="text-sm text-muted">{selected.city}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-themed p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted"><IconBase name="mail" size={13} /> {t('contact.info.email')}</p>
                <p className="mt-1 truncate text-sm text-body">{selected.email}</p>
              </div>
              <div className="rounded-xl border border-themed p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted"><IconBase name="phone" size={13} /> {t('contact.info.phone')}</p>
                <p className="mt-1 text-sm text-body">{selected.phone}</p>
              </div>
              <div className="rounded-xl border border-themed p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted"><IconBase name="video" size={13} /> {t('patients.columns.teleconsults')}</p>
                <p className="mt-1 text-sm font-semibold text-body">{selected.teleconsults}</p>
              </div>
              <div className="rounded-xl border border-themed p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted"><IconBase name="clock" size={13} /> {t('patients.columns.lastConsult')}</p>
                <p className="mt-1 text-sm text-body">{selected.lastConsult ? formatDateTime(selected.lastConsult) : '—'}</p>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-heading">{t('patients.consultHistory')}</h4>
              {history.length === 0 ? (
                <EmptyState icon="video" title={t('patients.noHistory')} />
              ) : (
                <ul className="space-y-2">
                  {history.map((c) => (
                    <li key={c.id} className="rounded-xl border border-themed p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-heading">{formatDateTime(c.datetime)}</p>
                        <ConsultStatusPill status={c.status} />
                      </div>
                      <p className="mt-1 text-xs text-muted">{c.reason}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <ConsultTypePill type={c.type} />
                        {c.duration > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs text-muted">
                            <IconBase name="clock" size={12} /> {formatDuration(c.duration)}
                          </span>
                        )}
                        <span className="ml-auto text-xs text-muted">{doctorById(c.doctorId)?.name}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}

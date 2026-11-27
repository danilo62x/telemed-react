import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { DOCTORS } from '@/data/mock'
import { SPECIALTIES } from '@/data/specialties'
import DoctorCard from '@/components/telemed/DoctorCard'

export default function DoctorsPage() {
  const { t } = useTranslation()
  usePageTitle(t('doctors.title'))
  const [filter, setFilter] = useState('')
  const [onlineOnly, setOnlineOnly] = useState(false)

  const doctors = useMemo(() => {
    let list = filter ? DOCTORS.filter((d) => d.specialtyId === filter) : DOCTORS
    if (onlineOnly) list = list.filter((d) => d.online)
    return list
  }, [filter, onlineOnly])

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('doctors.title')}</h1>
        <p className="mt-3 text-muted">{t('doctors.subtitle')}</p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('')}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
            filter === '' ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          {t('doctors.all')}
        </button>
        {SPECIALTIES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setFilter(s.id)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              filter === s.id ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t(`specialties.items.${s.nameKey}.name`)}
          </button>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input
            type="checkbox"
            checked={onlineOnly}
            onChange={(e) => setOnlineOnly(e.target.checked)}
            className="h-4 w-4 rounded border-themed accent-brand-500"
          />
          {t('doctors.onlineOnly')}
        </label>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {doctors.map((d) => (
          <DoctorCard key={d.id} doctor={d} showCta />
        ))}
      </div>
    </div>
  )
}

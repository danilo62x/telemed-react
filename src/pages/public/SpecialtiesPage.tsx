import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { SPECIALTIES } from '@/data/specialties'
import { doctorsBySpecialty } from '@/data/query'
import SpecialtyCard from '@/components/telemed/SpecialtyCard'

export default function SpecialtiesPage() {
  const { t } = useTranslation()
  usePageTitle(t('specialties.title'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('specialties.title')}</h1>
        <p className="mt-3 text-muted">{t('specialties.subtitle')}</p>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SPECIALTIES.map((s) => (
          <SpecialtyCard key={s.id} specialty={s} doctorCount={doctorsBySpecialty(s.id).length} />
        ))}
      </div>
    </div>
  )
}

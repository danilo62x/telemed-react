import { useTranslation } from 'react-i18next'
import type { Specialty } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  specialty: Specialty
  /** number of doctors in this specialty */
  doctorCount?: number
}

export default function SpecialtyCard({ specialty, doctorCount }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">
      <span
        className="flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${specialty.color}1f`, color: specialty.color }}
      >
        <IconBase name={specialty.icon} size={24} />
      </span>
      <h3 className="mt-5 text-lg font-semibold text-heading">
        {t(`specialties.items.${specialty.nameKey}.name`)}
      </h3>
      <p className="mt-2 text-sm text-muted">{t(`specialties.items.${specialty.nameKey}.desc`)}</p>
      {doctorCount != null && (
        <p className="mt-3 text-xs font-medium text-brand-600 dark:text-brand-400">
          {t('specialties.doctorCount', { count: doctorCount })}
        </p>
      )}
    </div>
  )
}

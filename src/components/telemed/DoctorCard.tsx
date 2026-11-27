import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Doctor } from '@/data/types'
import { getSpecialty } from '@/data/specialties'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import PresenceDot from './PresenceDot'

interface Props {
  doctor: Doctor
  showBio?: boolean
  /** show a "Consultar" CTA leading to registration */
  showCta?: boolean
}

export default function DoctorCard({ doctor, showBio = true, showCta = false }: Props) {
  const { t } = useTranslation()
  const sp = getSpecialty(doctor.specialtyId)
  return (
    <div className="surface-card flex flex-col rounded-2xl border p-6 text-center">
      <div className="mx-auto">
        <Avatar src={doctor.photo} name={doctor.name} size="xl" status={doctor.online ? 'online' : 'offline'} />
      </div>
      <h3 className="mt-4 font-semibold text-heading">{doctor.name}</h3>
      <p
        className="mt-1 inline-flex items-center justify-center gap-1.5 text-sm font-medium"
        style={{ color: sp.color }}
      >
        <IconBase name={sp.icon} size={15} />
        {t(`specialties.items.${sp.nameKey}.name`)}
      </p>
      <p className="mt-1 text-xs text-muted">{doctor.crm}</p>

      <div className="mt-2 flex items-center justify-center gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          <IconBase name="star" size={13} className="text-warning-500" /> {doctor.rating.toFixed(1)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <PresenceDot online={doctor.online} pulse={doctor.online} size="sm" />
          {t(doctor.online ? 'doctors.online' : 'doctors.offline')}
        </span>
      </div>

      {showBio && <p className="mt-3 text-sm text-muted">{doctor.bio}</p>}

      {showCta && (
        <Link
          to="/registro"
          className={`mt-4 flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition ${
            doctor.online
              ? 'bg-brand-500 text-white hover:bg-brand-600'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          <IconBase name="video" size={16} />
          {t(doctor.online ? 'doctors.consult' : 'doctors.schedule')}
        </Link>
      )}
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Consult } from '@/data/types'
import { patientById, doctorById } from '@/data/mock'
import { formatTime, age } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { ConsultStatusPill, ConsultTypePill } from './StatusPill'

interface Props {
  consult: Consult
  /** start / enter the teleconsult room */
  onEnter?: (c: Consult) => void
}

export default function ConsultRow({ consult, onEnter }: Props) {
  const { t, i18n } = useTranslation()
  const patient = patientById(consult.patientId)
  const doctor = doctorById(consult.doctorId)
  const enterable =
    consult.status === 'scheduled' || consult.status === 'in_progress' || consult.status === 'waiting'
  const live = consult.status === 'in_progress'

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">
      <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        <span className="text-base font-bold">{formatTime(consult.datetime, i18n.language)}</span>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar src={patient?.photo} name={patient?.name} size="sm" />
        <div className="min-w-0">
          <p className="truncate font-medium text-heading">{patient?.name ?? '—'}</p>
          <p className="truncate text-xs text-muted">
            {patient ? t('patients.ageYears', { count: age(patient.birthdate) }) + ' · ' : ''}
            {consult.reason}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">{doctor?.name}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ConsultTypePill type={consult.type} />
        <ConsultStatusPill status={consult.status} />
        {enterable && onEnter && (
          <button
            type="button"
            onClick={() => onEnter(consult)}
            className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-white transition ${
              live ? 'bg-success-500 hover:bg-success-600' : 'bg-brand-500 hover:bg-brand-600'
            }`}
          >
            <IconBase name="video" size={15} /> {t(live ? 'agenda.enter' : 'agenda.start')}
          </button>
        )}
        {!enterable && patient && (
          <Link
            to={`/app/consulta/${consult.id}`}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="eye" size={15} /> {t('common.view')}
          </Link>
        )}
      </div>
    </div>
  )
}

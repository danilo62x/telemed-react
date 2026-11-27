import { useTranslation } from 'react-i18next'
import type { QueueEntry } from '@/data/types'
import { patientById, doctorById } from '@/data/mock'
import { waitMinutes } from '@/data/query'
import { age, formatDuration } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'

interface Props {
  entry: QueueEntry
  /** position in the ordered queue (1-based) */
  position: number
  /** call this patient into the room */
  onCall: (entry: QueueEntry) => void
}

export default function QueueItem({ entry, position, onCall }: Props) {
  const { t } = useTranslation()
  const patient = patientById(entry.patientId)
  const doctor = doctorById(entry.doctorId)
  const wait = waitMinutes(entry.enteredAt)
  const longWait = wait >= 15

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-themed p-4 sm:flex-row sm:items-center">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        {position}
      </span>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar src={patient?.photo} name={patient?.name} size="sm" />
        <div className="min-w-0">
          <p className="truncate font-medium text-heading">{patient?.name ?? '—'}</p>
          <p className="truncate text-xs text-muted">
            {patient ? t('patients.ageYears', { count: age(patient.birthdate) }) + ' · ' : ''}
            {entry.reason}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">{doctor?.name}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {entry.priority === 'priority' && (
          <Badge color="error" variant="soft" icon="alert-triangle">
            {t('queue.priority')}
          </Badge>
        )}
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            longWait
              ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          <IconBase name="clock" size={13} /> {formatDuration(wait)}
        </span>
        <button
          type="button"
          onClick={() => onCall(entry)}
          className="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="video" size={15} /> {t('queue.call')}
        </button>
      </div>
    </div>
  )
}

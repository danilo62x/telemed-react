import { useTranslation } from 'react-i18next'
import type { ConsultStatus, ConsultType } from '@/data/types'
import Badge from '@/components/ui/Badge'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const STATUS_COLOR: Record<ConsultStatus, Color> = {
  scheduled: 'brand',
  waiting: 'warning',
  in_progress: 'success',
  completed: 'gray',
  cancelled: 'error',
}

export function ConsultStatusPill({ status }: { status: ConsultStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={STATUS_COLOR[status]} dot>
      {t(`consults.statuses.${status}`)}
    </Badge>
  )
}

export function ConsultTypePill({ type }: { type: ConsultType }) {
  const { t } = useTranslation()
  return (
    <Badge color={type === 'video' ? 'brand' : 'gray'} icon={type === 'video' ? 'video' : 'refresh-cw'}>
      {t(`consults.types.${type}`)}
    </Badge>
  )
}

import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import type { Patient } from '@/data/types'
import { age, formatDate } from '@/lib/format'
import DataTable from '@/components/ui/DataTable'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'

interface Props {
  patients: Patient[]
  pageSize?: number
  onSelect?: (p: Patient) => void
}

export default function PatientTable({ patients, pageSize = 8, onSelect }: Props) {
  const { t, i18n } = useTranslation()

  const columns = useMemo<ColumnDef<Patient, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('patients.columns.name'),
        cell: ({ row }) => {
          const p = row.original
          return (
            <button type="button" onClick={() => onSelect?.(p)} className="flex items-center gap-3 text-left">
              <Avatar src={p.photo} name={p.name} size="sm" />
              <div>
                <p className="font-medium text-heading hover:text-brand-600">{p.name}</p>
                <p className="text-xs text-muted">{p.email}</p>
              </div>
            </button>
          )
        },
      },
      {
        id: 'age',
        header: t('patients.columns.age'),
        accessorFn: (p) => age(p.birthdate),
        cell: ({ row }) => (
          <span className="text-muted">
            {t('patients.ageYears', { count: age(row.original.birthdate) })} · {t(`patients.sexes.${row.original.sex}`)}
          </span>
        ),
      },
      {
        accessorKey: 'city',
        header: t('patients.columns.city'),
        cell: ({ row }) => <span className="text-muted">{row.original.city}</span>,
      },
      {
        accessorKey: 'teleconsults',
        header: t('patients.columns.teleconsults'),
        cell: ({ row }) => (
          <Badge color="brand" variant="soft" icon="video">
            {row.original.teleconsults}
          </Badge>
        ),
      },
      {
        accessorKey: 'lastConsult',
        header: t('patients.columns.lastConsult'),
        cell: ({ row }) =>
          row.original.lastConsult ? (
            <span className="text-muted">{formatDate(row.original.lastConsult, i18n.language)}</span>
          ) : (
            <span className="text-xs text-muted">—</span>
          ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onSelect?.(row.original)}
              className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
              aria-label={t('patients.openHistory')}
            >
              <IconBase name="chevron-right" size={16} />
            </button>
          </div>
        ),
      },
    ],
    [t, i18n.language, onSelect]
  )

  return <DataTable columns={columns} data={patients} pageSize={pageSize} />
}

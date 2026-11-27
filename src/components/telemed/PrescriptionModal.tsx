import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PrescriptionDrug } from '@/data/types'
import { useTeleStore } from '@/stores/tele'
import { useUiStore } from '@/stores/ui'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'

interface Props {
  open: boolean
  onClose: () => void
  patientId: number
  doctorId: number
  consultId?: number | null
}

const emptyDrug = (): PrescriptionDrug => ({ name: '', dosage: '', duration: '' })

export default function PrescriptionModal({ open, onClose, patientId, doctorId, consultId = null }: Props) {
  const { t } = useTranslation()
  const addPrescription = useTeleStore((s) => s.addPrescription)
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)

  const [drugs, setDrugs] = useState<PrescriptionDrug[]>([emptyDrug()])
  const [notes, setNotes] = useState('')

  function update(i: number, patch: Partial<PrescriptionDrug>) {
    setDrugs((list) => list.map((d, idx) => (idx === i ? { ...d, ...patch } : d)))
  }
  function addRow() {
    setDrugs((list) => [...list, emptyDrug()])
  }
  function removeRow(i: number) {
    setDrugs((list) => (list.length === 1 ? list : list.filter((_, idx) => idx !== i)))
  }

  function handleSubmit() {
    const valid = drugs.filter((d) => d.name.trim())
    if (valid.length === 0) {
      notifyError(t('prescriptions.errors.empty'))
      return
    }
    addPrescription({ patientId, doctorId, consultId, drugs: valid, notes })
    notify(t('prescriptions.created'))
    setDrugs([emptyDrug()])
    setNotes('')
    onClose()
  }

  const input = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={t('prescriptions.newTitle')}
      size="lg"
      footer={(close) => (
        <>
          <button
            type="button"
            onClick={close}
            className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            {t('common.save')}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <div className="space-y-3">
          {drugs.map((d, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-themed p-3 sm:grid-cols-[1.5fr_1fr_1fr_auto]">
              <input
                value={d.name}
                onChange={(e) => update(i, { name: e.target.value })}
                placeholder={t('prescriptions.fields.drug')}
                className={input}
              />
              <input
                value={d.dosage}
                onChange={(e) => update(i, { dosage: e.target.value })}
                placeholder={t('prescriptions.fields.dosage')}
                className={input}
              />
              <input
                value={d.duration}
                onChange={(e) => update(i, { duration: e.target.value })}
                placeholder={t('prescriptions.fields.duration')}
                className={input}
              />
              <button
                type="button"
                onClick={() => removeRow(i)}
                disabled={drugs.length === 1}
                aria-label={t('common.delete')}
                className="flex h-9 w-9 items-center justify-center self-center rounded-lg text-muted transition hover:bg-error-50 hover:text-error-500 disabled:opacity-30 dark:hover:bg-error-500/10"
              >
                <IconBase name="trash" size={16} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addRow}
          className="flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          <IconBase name="plus" size={16} /> {t('prescriptions.addDrug')}
        </button>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('prescriptions.fields.notes')}</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder={t('prescriptions.fields.notesPlaceholder')}
            className={input}
          />
        </div>
      </div>
    </ModalBase>
  )
}

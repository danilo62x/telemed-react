import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTeleStore } from '@/stores/tele'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { consultById, doctorById, patientById } from '@/data/mock'
import { elapsedClock, age } from '@/lib/format'
import VideoCallMock from '@/components/telemed/VideoCallMock'
import ChatPanel from '@/components/telemed/ChatPanel'
import PrescriptionItem from '@/components/telemed/PrescriptionItem'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import PrescriptionModal from '@/components/telemed/PrescriptionModal'
import { ConsultTypePill } from '@/components/telemed/StatusPill'

export default function ConsultPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const consultId = Number(id)

  const user = useAuthStore((s) => s.user)
  const consults = useTeleStore((s) => s.consults)
  const messages = useTeleStore((s) => s.messages)
  const prescriptions = useTeleStore((s) => s.prescriptions)
  const noteDrafts = useTeleStore((s) => s.noteDrafts)
  const sendChatMessage = useTeleStore((s) => s.sendChatMessage)
  const setNoteDraft = useTeleStore((s) => s.setNoteDraft)
  const endConsult = useTeleStore((s) => s.endConsult)
  const startConsult = useTeleStore((s) => s.startConsult)
  const notify = useUiStore((s) => s.notifySuccess)

  // Read consult from store (mutable) falling back to static mock.
  const consult = useMemo(() => consults.find((c) => c.id === consultId) ?? consultById(consultId), [consults, consultId])
  const patient = consult ? patientById(consult.patientId) : undefined
  const doctor = consult ? doctorById(consult.doctorId) : undefined

  usePageTitle(patient ? t('room.title', { name: patient.name }) : t('room.titleGeneric'))

  const [tab, setTab] = useState(0)
  const [rxOpen, setRxOpen] = useState(false)
  const [clock, setClock] = useState('00:00')

  // Make sure the consult is in progress when the doctor opens the room.
  useEffect(() => {
    if (consult && (consult.status === 'scheduled' || consult.status === 'waiting')) {
      startConsult(consult.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consultId])

  // Live elapsed timer.
  const startedAt = useMemo(() => new Date().toISOString(), [consultId])
  useEffect(() => {
    const tick = () => setClock(elapsedClock(startedAt))
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [startedAt])

  const consultMessages = useMemo(
    () => messages.filter((m) => m.consultId === consultId).sort((a, b) => +new Date(a.at) - +new Date(b.at)),
    [messages, consultId]
  )
  const consultRx = useMemo(
    () => prescriptions.filter((p) => p.consultId === consultId).sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [prescriptions, consultId]
  )
  const note = noteDrafts[consultId] ?? ''

  if (!consult || !patient) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <h1 className="text-xl font-semibold text-heading">{t('room.notFound')}</h1>
        <Link to="/app/agenda" className="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700">
          ← {t('agenda.title')}
        </Link>
      </div>
    )
  }

  function handleEnd() {
    const minutes = Math.max(1, Math.round((Date.now() - new Date(startedAt).getTime()) / 60000))
    endConsult(consult!.id, minutes)
    notify(t('room.ended'))
    navigate('/app/agenda')
  }

  const tabs = [
    {
      label: t('room.tabs.chat'),
      icon: 'message-circle',
      content: (
        <div className="h-[420px]">
          <ChatPanel
            messages={consultMessages}
            onSend={(text) => sendChatMessage(consultId, 'doctor', text)}
          />
        </div>
      ),
    },
    {
      label: t('room.tabs.notes'),
      icon: 'file-text',
      content: (
        <div>
          <textarea
            value={note}
            onChange={(e) => setNoteDraft(consultId, e.target.value)}
            rows={14}
            placeholder={t('room.notesPlaceholder')}
            className="focus-ring w-full rounded-lg border border-themed bg-transparent p-3 text-sm text-body"
          />
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
            <IconBase name="check-circle" size={14} className="text-success-500" />
            {t('room.notesSaved')}
          </p>
        </div>
      ),
    },
    {
      label: t('room.tabs.prescription'),
      icon: 'pill',
      content: (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setRxOpen(true)}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('prescriptions.new')}
          </button>
          {consultRx.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">{t('room.noPrescriptions')}</p>
          ) : (
            consultRx.map((p) => <PrescriptionItem key={p.id} prescription={p} showPatient={false} />)
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      {/* Header: patient + timer */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/app/agenda"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
            aria-label={t('common.back')}
          >
            <IconBase name="chevron-right" size={18} className="rotate-180" />
          </Link>
          <Avatar src={patient.photo} name={patient.name} size="md" />
          <div>
            <h1 className="text-lg font-bold text-heading">{patient.name}</h1>
            <p className="text-xs text-muted">
              {t('patients.ageYears', { count: age(patient.birthdate) })} · {patient.city}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ConsultTypePill type={consult.type} />
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 font-mono text-sm font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <IconBase name="clock" size={15} /> {clock}
          </span>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
        {/* Video stage */}
        <div>
          <VideoCallMock patient={patient} doctor={doctor} timer={clock} onEnd={handleEnd} />
          <div className="mt-3 rounded-xl border border-themed p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{t('room.reason')}</p>
            <p className="mt-1 text-sm text-body">{consult.reason}</p>
          </div>
        </div>

        {/* Sidebar tabs: chat / notes / prescription */}
        <div className="surface-card rounded-2xl border p-5">
          <Tabs tabs={tabs} value={tab} onChange={setTab} />
        </div>
      </div>

      <PrescriptionModal
        open={rxOpen}
        onClose={() => setRxOpen(false)}
        patientId={consult.patientId}
        doctorId={user?.id ?? consult.doctorId}
        consultId={consult.id}
      />
    </>
  )
}

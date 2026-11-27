import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Doctor, Patient } from '@/data/types'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'

interface Props {
  /** the remote party shown in the main stage (the patient, from the doctor's view) */
  patient?: Patient
  /** the local doctor shown in the picture-in-picture tile */
  doctor?: Doctor
  /** live timer label, e.g. "12:04" */
  timer?: string
  /** invoked when the doctor ends the call */
  onEnd?: () => void
}

interface ControlButton {
  key: string
  on: string
  off: string
  toggled: boolean
  toggle: () => void
}

/**
 * Non-functional teleconsultation video stage. Renders a 16:9 remote feed with
 * the patient placeholder, a picture-in-picture doctor tile and a styled control
 * bar (mic / camera / screen share / end). Buttons toggle visual state only.
 */
export default function VideoCallMock({ patient, doctor, timer, onEnd }: Props) {
  const { t } = useTranslation()
  const [micOff, setMicOff] = useState(false)
  const [camOff, setCamOff] = useState(false)
  const [sharing, setSharing] = useState(false)

  const controls: ControlButton[] = [
    { key: 'mic', on: 'mic', off: 'mic-off', toggled: micOff, toggle: () => setMicOff((v) => !v) },
    { key: 'cam', on: 'video', off: 'video-off', toggled: camOff, toggle: () => setCamOff((v) => !v) },
    { key: 'share', on: 'share-screen', off: 'share-screen', toggled: sharing, toggle: () => setSharing((v) => !v) },
  ]

  return (
    <div className="overflow-hidden rounded-2xl border border-themed bg-gray-950">
      {/* Remote stage (patient) — 16:9 */}
      <div className="relative aspect-video w-full bg-gradient-to-br from-gray-800 via-gray-900 to-black">
        {/* connection / encryption status */}
        <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
            {t('room.connected')}
          </span>
          {timer && (
            <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              <IconBase name="clock" size={12} /> {timer}
            </span>
          )}
        </div>
        <div className="absolute right-4 top-4 z-10">
          <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <IconBase name="shield-lock" size={12} /> {t('room.encrypted')}
          </span>
        </div>

        {/* patient placeholder centered */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <Avatar src={patient?.photo} name={patient?.name} size="xl" />
          <p className="mt-4 text-lg font-semibold text-white">{patient?.name ?? t('room.guest')}</p>
          <p className="mt-1 text-sm text-white/60">{t('room.patientLabel')}</p>
        </div>

        {/* picture-in-picture: the doctor (local) */}
        <div className="absolute bottom-4 right-4 z-10 w-32 overflow-hidden rounded-xl border border-white/15 bg-gray-800/80 shadow-theme-lg sm:w-40">
          <div className="flex aspect-video flex-col items-center justify-center">
            {camOff ? (
              <span className="flex flex-col items-center text-white/60">
                <IconBase name="video-off" size={20} />
                <span className="mt-1 text-[10px]">{t('room.camOff')}</span>
              </span>
            ) : (
              <>
                <Avatar src={doctor?.photo} name={doctor?.name} size="md" />
                <span className="mt-1.5 max-w-full truncate px-2 text-[11px] font-medium text-white">
                  {t('room.you')}
                </span>
              </>
            )}
          </div>
          {micOff && (
            <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-error-500 text-white">
              <IconBase name="mic-off" size={11} />
            </span>
          )}
        </div>

        {sharing && (
          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1 text-xs font-medium text-white">
            <IconBase name="share-screen" size={12} /> {t('room.sharing')}
          </div>
        )}
      </div>

      {/* Control bar */}
      <div className="flex items-center justify-center gap-3 bg-gray-900 px-4 py-4">
        {controls.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={c.toggle}
            aria-pressed={c.toggled}
            aria-label={t(`room.controls.${c.key}`)}
            title={t(`room.controls.${c.key}`)}
            className={`flex h-12 w-12 items-center justify-center rounded-full text-white transition ${
              c.toggled ? 'bg-error-500 hover:bg-error-600' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <IconBase name={c.toggled ? c.off : c.on} size={20} />
          </button>
        ))}
        <button
          type="button"
          onClick={onEnd}
          aria-label={t('room.controls.end')}
          title={t('room.controls.end')}
          className="flex h-12 items-center gap-2 rounded-full bg-error-500 px-6 font-medium text-white transition hover:bg-error-600"
        >
          <IconBase name="phone-off" size={20} />
          <span className="hidden text-sm sm:inline">{t('room.controls.end')}</span>
        </button>
      </div>
    </div>
  )
}

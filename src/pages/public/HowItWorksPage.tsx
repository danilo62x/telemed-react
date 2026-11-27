import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const STEPS = [
  { key: 's1', icon: 'stethoscope' },
  { key: 's2', icon: 'calendar' },
  { key: 's3', icon: 'video' },
]
const FEATURES = [
  { key: 'f1', icon: 'monitor' },
  { key: 'f2', icon: 'shield-lock' },
  { key: 'f3', icon: 'pill' },
  { key: 'f4', icon: 'clock' },
]

export default function HowItWorksPage() {
  const { t } = useTranslation()
  usePageTitle(t('how.title'))

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('how.title')}</h1>
        <p className="mt-4 text-lg text-muted">{t('how.intro')}</p>
      </div>

      <div className="mt-14 space-y-8">
        {STEPS.map((s, i) => (
          <div key={s.key} className="surface-card flex items-start gap-5 rounded-2xl border p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
              <IconBase name={s.icon} size={22} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                {t('how.step', { n: i + 1 })}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-heading">{t(`landing.how.steps.${s.key}.title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`landing.how.steps.${s.key}.desc`)}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-16 text-center text-2xl font-bold text-heading">{t('how.featuresTitle')}</h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.key} className="surface-card rounded-2xl border p-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name={f.icon} size={24} />
            </span>
            <h3 className="mt-4 text-base font-semibold text-heading">{t(`how.features.${f.key}.title`)}</h3>
            <p className="mt-2 text-sm text-muted">{t(`how.features.${f.key}.desc`)}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 overflow-hidden rounded-3xl bg-brand-500 px-6 py-12 text-center">
        <h2 className="text-2xl font-bold text-white">{t('how.ctaTitle')}</h2>
        <Link
          to="/registro"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
        >
          <IconBase name="video" size={16} />
          {t('how.ctaButton')}
        </Link>
      </div>
    </div>
  )
}

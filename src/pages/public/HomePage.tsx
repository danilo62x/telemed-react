import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { SPECIALTIES } from '@/data/specialties'
import { DOCTORS } from '@/data/mock'
import { doctorsBySpecialty, onlineDoctors } from '@/data/query'
import IconBase from '@/components/ui/IconBase'
import SpecialtyCard from '@/components/telemed/SpecialtyCard'
import DoctorCard from '@/components/telemed/DoctorCard'
import Avatar from '@/components/ui/Avatar'

const STEPS = ['s1', 's2', 's3']
const STATS = [
  { value: '8', key: 'specialties' },
  { value: '50+', key: 'doctors' },
  { value: '120k+', key: 'consults' },
  { value: '4.9★', key: 'rating' },
]
// Avatar URLs — curated Unsplash people photos, deterministic by seed (person-1..3)
const TESTIMONIALS = [
  { id: 1, key: 't1', name: 'Mariana A.', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=160&h=160&fit=crop&q=70&auto=format' },
  { id: 2, key: 't2', name: 'Carlos E.',  photo: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=160&h=160&fit=crop&q=70&auto=format' },
  { id: 3, key: 't3', name: 'Juliana C.', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&h=160&fit=crop&q=70&auto=format' },
]

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()

  const featuredSpecialties = SPECIALTIES.slice(0, 6)
  const online = onlineDoctors().slice(0, 4)
  const featured = online.length >= 4 ? online : DOCTORS.slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-themed bg-card-bg px-3 py-1 text-xs font-medium text-brand-600 surface-card">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              {t('landing.hero.badge')}
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl">
              {t('landing.hero.title')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">{t('landing.hero.subtitle')}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/registro"
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
              >
                {t('landing.hero.ctaPrimary')}
                <IconBase name="video" size={18} />
              </Link>
              <Link
                to="/como-funciona"
                className="flex h-12 items-center justify-center rounded-lg border border-themed bg-card-bg px-6 text-sm font-semibold text-body transition hover:bg-gray-50 surface-card dark:hover:bg-gray-800"
              >
                {t('landing.hero.ctaSecondary')}
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">{t('landing.hero.note')}</p>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.key} className="surface-card rounded-2xl border p-5 text-center">
                <p className="text-2xl font-bold text-heading sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs text-muted">{t(`landing.stats.${s.key}`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section id="specialties" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-heading">{t('landing.specialties.title')}</h2>
          <p className="mt-3 text-muted">{t('landing.specialties.subtitle')}</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredSpecialties.map((s) => (
            <SpecialtyCard key={s.id} specialty={s} doctorCount={doctorsBySpecialty(s.id).length} />
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link to="/especialidades" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            {t('landing.specialties.viewAll')} →
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-themed bg-card-bg surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-heading">{t('landing.how.title')}</h2>
            <p className="mt-3 text-muted">{t('landing.how.subtitle')}</p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s} className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-heading">{t(`landing.how.steps.${s}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`landing.how.steps.${s}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors online */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-heading">{t('landing.doctors.title')}</h2>
          <p className="mt-3 text-muted">{t('landing.doctors.subtitle')}</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((d) => (
            <DoctorCard key={d.id} doctor={d} showBio={false} showCta />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-themed bg-card-bg surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-heading">{t('landing.testimonials.title')}</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((tm) => (
              <figure key={tm.id} className="rounded-2xl border border-themed p-6">
                <div className="flex gap-0.5 text-warning-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <IconBase key={i} name="star" size={15} />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm text-body">"{t(`landing.testimonials.${tm.key}`)}"</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <Avatar src={tm.photo} name={tm.name} size="sm" />
                  <span className="text-sm font-medium text-heading">{tm.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center">
          <h2 className="text-3xl font-bold text-white">{t('landing.cta.title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-50">{t('landing.cta.subtitle')}</p>
          <Link
            to="/registro"
            className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <IconBase name="video" size={18} />
            {t('landing.cta.button')}
          </Link>
        </div>
      </section>
    </>
  )
}

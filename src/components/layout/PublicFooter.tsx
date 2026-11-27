import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

export default function PublicFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-themed bg-card-bg surface-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <IconBase name="video" size={18} />
              </span>
              <span className="text-lg font-bold text-heading">{t('brand')}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">{t('landing.footer.tagline')}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              <li className="flex items-center gap-2">
                <IconBase name="map-pin" size={15} /> {t('landing.contactInfo.address')}
              </li>
              <li className="flex items-center gap-2">
                <IconBase name="phone" size={15} /> {t('landing.contactInfo.phone')}
              </li>
              <li className="flex items-center gap-2">
                <IconBase name="clock" size={15} /> {t('landing.contactInfo.hours')}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-heading">{t('landing.footer.navTitle')}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/especialidades" className="text-muted hover:text-brand-600">{t('nav.specialties')}</Link></li>
              <li><Link to="/medicos" className="text-muted hover:text-brand-600">{t('nav.doctors')}</Link></li>
              <li><Link to="/como-funciona" className="text-muted hover:text-brand-600">{t('nav.how')}</Link></li>
              <li><Link to="/sobre" className="text-muted hover:text-brand-600">{t('nav.about')}</Link></li>
              <li><Link to="/contato" className="text-muted hover:text-brand-600">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-heading">{t('landing.footer.accessTitle')}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/login" className="text-muted hover:text-brand-600">{t('nav.login')}</Link></li>
              <li><Link to="/registro" className="text-muted hover:text-brand-600">{t('nav.bookConsult')}</Link></li>
              <li><a href="#" className="text-muted hover:text-brand-600">{t('landing.footer.privacy')}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p className="text-xs text-muted">© {year} {t('brand')}. {t('landing.footer.rights')}</p>
          <div className="flex items-center gap-3">
            {['globe', 'mail', 'phone'].map((icon) => (
              <a
                key={icon}
                href="#"
                aria-label={icon}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <IconBase name={icon} size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

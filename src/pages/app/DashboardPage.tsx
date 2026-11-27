import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useTeleStore } from '@/stores/tele'
import { useUiStore } from '@/stores/ui'
import { CONSULTS_SERIES, patientById } from '@/data/mock'
import { getSpecialty } from '@/data/specialties'
import {
  computeMetrics,
  consultsBySpecialty,
  upcomingConsults,
  queueOrdered,
  waitMinutes,
} from '@/data/query'
import { formatCurrency, formatTime, formatDuration } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/telemed/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import { ConsultStatusPill } from '@/components/telemed/StatusPill'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const consults = useTeleStore((s) => s.consults)
  const queue = useTeleStore((s) => s.queue)
  const callNext = useTeleStore((s) => s.callNext)
  const notify = useUiStore((s) => s.notifySuccess)

  const m = computeMetrics(consults, queue)
  const bySpecialty = consultsBySpecialty(consults)
  const upcoming = upcomingConsults(consults, 6)
  const ordered = queueOrdered(queue).slice(0, 5)

  const areaOptions: ApexOptions = {
    chart: { stacked: true },
    xaxis: { categories: CONSULTS_SERIES.categories },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#0ba5ec'],
  }

  const donutOptions: ApexOptions = {
    labels: bySpecialty.map((s) => t(`specialties.items.${getSpecialty(s.specialtyId).nameKey}.name`)),
    colors: bySpecialty.map((s) => getSpecialty(s.specialtyId).color),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
    plotOptions: { pie: { donut: { size: '62%' } } },
  }

  function handleCallNext() {
    const entry = callNext()
    if (!entry) return
    notify(t('queue.calling'))
    navigate(`/app/consulta/${entry.consultId}`)
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpis.consultsToday')} value={m.consultsToday} icon="video" accent="brand" trend="up" trendValue="9%" />
        <KpiCard title={t('dashboard.kpis.inQueue')} value={m.inQueue} icon="list" accent="warning" />
        <KpiCard title={t('dashboard.kpis.avgDuration')} value={formatDuration(m.avgDuration)} icon="clock" accent="info" />
        <KpiCard title={t('dashboard.kpis.revenue')} value={formatCurrency(m.revenue, lang)} icon="dollar" accent="success" trend="up" trendValue="12%" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.consultsTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[
                { name: t('consults.types.video'), data: CONSULTS_SERIES.video },
                { name: t('consults.types.return'), data: CONSULTS_SERIES.return },
              ]}
              options={areaOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.bySpecialtyTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={320} series={bySpecialty.map((s) => s.count)} options={donutOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.upcomingTitle')}</h3>
            <Link to="/app/agenda" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <ul className="mt-4 divide-y divide-themed">
            {upcoming.map((c) => {
              const p = patientById(c.patientId)
              return (
                <li key={c.id} className="flex items-center gap-3 py-3">
                  <span className="w-14 shrink-0 text-sm font-bold text-brand-600 dark:text-brand-400">
                    {formatTime(c.datetime, lang)}
                  </span>
                  <Avatar src={p?.photo} name={p?.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-heading">{p?.name ?? '—'}</p>
                    <p className="truncate text-xs text-muted">{c.reason}</p>
                  </div>
                  <ConsultStatusPill status={c.status} />
                </li>
              )
            })}
          </ul>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.queueTitle')}</h3>
            <Link to="/app/fila" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {ordered.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('queue.empty')}</p>
          ) : (
            <>
              <ul className="mt-4 divide-y divide-themed">
                {ordered.map((q) => {
                  const p = patientById(q.patientId)
                  return (
                    <li key={q.id} className="flex items-center gap-3 py-3">
                      <Avatar src={p?.photo} name={p?.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-heading">{p?.name ?? '—'}</p>
                        <p className="truncate text-xs text-muted">{q.reason}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <IconBase name="clock" size={13} /> {formatDuration(waitMinutes(q.enteredAt))}
                      </span>
                    </li>
                  )
                })}
              </ul>
              <button
                type="button"
                onClick={handleCallNext}
                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="video" size={16} /> {t('queue.callNext')}
              </button>
            </>
          )}
        </div>
      </div>
    </>
  )
}

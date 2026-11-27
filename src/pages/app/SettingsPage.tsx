import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { SPECIALTIES } from '@/data/specialties'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { TextField, SelectField } from '@/components/ui/FormikField'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)
  const [tab, setTab] = useState(0)

  const [care, setCare] = useState({ autoQueue: true, maxQueue: '8', acceptingNew: true })
  const [notif, setNotif] = useState({ queue: true, consults: true, prescriptions: false, email: false })

  const profile = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', crm: user?.crm ?? '', specialty: user?.specialty ?? 'general' }}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        updateProfile(values)
        notify(t('settings.profile.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="flex items-center gap-4">
          <Avatar src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&h=160&fit=crop&q=70&auto=format" name={user?.name} size="lg" status="online" />
          <button type="button" className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('settings.profile.changePhoto')}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.profile.name')} />
          <TextField name="email" label={t('settings.profile.email')} type="email" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="crm" label={t('settings.profile.crm')} />
          <SelectField name="specialty" label={t('settings.profile.specialty')}>
            {SPECIALTIES.map((s) => (
              <option key={s.id} value={s.id}>{t(`specialties.items.${s.nameKey}.name`)}</option>
            ))}
          </SelectField>
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.profile.save')}
        </button>
      </Form>
    </Formik>
  )

  const careTab = (
    <div className="max-w-xl space-y-5">
      <div className="flex items-center justify-between border-b border-themed py-4">
        <div>
          <p className="text-sm font-medium text-heading">{t('settings.care.acceptingNew')}</p>
          <p className="text-xs text-muted">{t('settings.care.acceptingNewDesc')}</p>
        </div>
        <SwitchToggle checked={care.acceptingNew} onChange={(v) => setCare({ ...care, acceptingNew: v })} />
      </div>
      <div className="flex items-center justify-between border-b border-themed py-4">
        <div>
          <p className="text-sm font-medium text-heading">{t('settings.care.autoQueue')}</p>
          <p className="text-xs text-muted">{t('settings.care.autoQueueDesc')}</p>
        </div>
        <SwitchToggle checked={care.autoQueue} onChange={(v) => setCare({ ...care, autoQueue: v })} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading">{t('settings.care.maxQueue')}</label>
        <input
          type="number"
          min={1}
          value={care.maxQueue}
          onChange={(e) => setCare({ ...care, maxQueue: e.target.value })}
          className="focus-ring h-11 w-40 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        />
      </div>
      <button
        type="button"
        onClick={() => notify(t('settings.care.saved'))}
        className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
      >
        {t('common.save')}
      </button>
    </div>
  )

  const Row = ({ k, val, onChange }: { k: string; val: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between border-b border-themed py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}`)}</p>
        <p className="text-xs text-muted">{t(`settings.notifications.${k}Desc`)}</p>
      </div>
      <SwitchToggle checked={val} onChange={onChange} />
    </div>
  )

  const notifications = (
    <div className="max-w-xl">
      <Row k="queue" val={notif.queue} onChange={(v) => setNotif({ ...notif, queue: v })} />
      <Row k="consults" val={notif.consults} onChange={(v) => setNotif({ ...notif, consults: v })} />
      <Row k="prescriptions" val={notif.prescriptions} onChange={(v) => setNotif({ ...notif, prescriptions: v })} />
      <Row k="email" val={notif.email} onChange={(v) => setNotif({ ...notif, email: v })} />
      <button
        type="button"
        onClick={() => notify(t('settings.notifications.saved'))}
        className="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
      >
        {t('common.save')}
      </button>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user-md', content: profile },
            { label: t('settings.tabs.care'), icon: 'video', content: careTab },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notifications },
          ]}
        />
      </div>
    </>
  )
}

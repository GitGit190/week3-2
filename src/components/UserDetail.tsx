import { useTranslation } from 'react-i18next'
import { skipToken } from '@reduxjs/toolkit/query'
import { useFormatters } from '@/i18n/formatters'
import { formatUserAddress } from '@/pages/user/userTransforms'
import { useGetUserProfileQuery } from '@/services/usersApi'
import type { UserProfile, UserTableRow } from '@/type/user'

const profileFields = [
  'maidenName', 'birthDate',
  'bloodGroup', 'height', 'weight', 'eyeColor', 'hair',
  'university', 'bank',
] as const satisfies readonly (keyof UserProfile)[]

export default function UserDetail({ user }: { user: UserTableRow }) {
  const { t } = useTranslation('users')
  const { formatNumber, formatDate } = useFormatters()
  const { currentData: extra, error, isFetching, refetch } = useGetUserProfileQuery(
    user.id < 0 ? skipToken : { id: user.id, fields: profileFields },
  )

  const profile = { ...extra, ...user }
  const details = [
    [t('fields.username'), profile.username],
    [t('fields.email'), profile.email],
    [t('fields.phone'), profile.phone],
    [t('fields.gender'), profile.gender],
    [t('fields.age'), profile.age == null ? undefined : formatNumber(profile.age)],
    [t('fields.role'), profile.role && t('roles.' + profile.role, { defaultValue: profile.role })],
    [t('fields.address'), formatUserAddress(profile.address)],
    [t('fields.maidenName'), profile.maidenName],
    [t('fields.birthDate'), profile.birthDate && formatDate(profile.birthDate)],
    [t('fields.university'), profile.university],
    [t('fields.bloodGroup'), profile.bloodGroup],
    [t('fields.height'), profile.height == null ? undefined : formatNumber(profile.height)],
    [t('fields.weight'), profile.weight == null ? undefined : formatNumber(profile.weight)],
    [t('fields.eyeColor'), profile.eyeColor],
    [t('fields.hair'), profile.hair && [profile.hair.color, profile.hair.type].join(', ')],
  ]
  const { bank, company } = profile

  return (
    <section aria-label={t('profile.label')} className="space-y-4">
      <div className="media-row">
        {profile.image && <img src={profile.image} alt="" className="size-14 shrink-0 rounded-full bg-accent-muted object-cover" />}
        <h3 className="detail-heading">{profile.firstName} {profile.lastName}</h3>
      </div>
      {isFetching && !extra && <p role="status" className="muted-body-text">{t('profile.loading')}</p>}
      {error != null && (
        <div className="feedback-row">
          <p role="alert">{t('errors.profile')}</p>
          <button type="button" className="button button-outline" onClick={() => void refetch()}>{t('profile.retry')}</button>
        </div>
      )}
      <dl className="grid gap-4 rounded-lg border border-divider p-4 text-body-sm sm:grid-cols-2 lg:grid-cols-3">
        {details.filter(([, value]) => value !== undefined && value !== '').map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-text-muted">{label}</dt>
            <dd className="mt-0.5 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {company?.name && (
        <section className="bordered-card text-body-sm">
          <h4 className="mb-2 text-h4 font-semibold">{t('fields.company')}</h4>
          <p className="font-medium">{company.name}</p>
          <p>{[company.title, company.department].filter(Boolean).join(' · ')}</p>
          {company.address && <p className="mt-1 text-text-muted">{formatUserAddress(company.address)}</p>}
        </section>
      )}
      {bank && (
        <section className="bordered-card text-body-sm">
          <h4 className="mb-2 text-h4 font-semibold">{t('profile.bank')}</h4>
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              [t('profile.cardNumber'), bank.cardNumber && `•••• ${bank.cardNumber.slice(-4)}`],
              [t('profile.cardType'), bank.cardType],
              [t('profile.cardExpiration'), bank.cardExpire],
              [t('profile.cardCurrency'), bank.currency],
            ].filter(([, value]) => value).map(([label, value]) => (
              <div key={label}>
                <dt className="text-text-muted">{label}</dt>
                <dd className="mt-0.5">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </section>
  )
}

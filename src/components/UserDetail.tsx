import { useEffect, useState } from 'react'
import api, { apiError } from '../axios/axios'
import { formatUserAddress, userFields } from '../pages/user/userDirectory'
import type { UserListItem, UserProfile } from '../type/user'

const profileFields = 'maidenName,birthDate,bloodGroup,height,weight,eyeColor,hair,university,bank'

export default function UserDetail({ user }: { user: UserListItem }) {
  const [extra, setExtra] = useState<UserProfile>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (user.id < 0) return
    const controller = new AbortController()
    api.get<UserProfile>('/users/' + user.id, {
      params: { select: userFields + ',' + profileFields },
      signal: controller.signal,
    })
      .then(({ data }) => { if (!controller.signal.aborted) setExtra(data) })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setError(apiError(error, 'Could not load the full profile.'))
      })
    return () => controller.abort()
  }, [user.id, attempt])

  const profile = { ...extra, ...user }
  const details = [
    ['Username', profile.username],
    ['Email', profile.email],
    ['Phone', profile.phone],
    ['Gender', profile.gender],
    ['Age', profile.age],
    ['Role', profile.role],
    ['Address', formatUserAddress(profile.address)],
    ['Maiden name', profile.maidenName],
    ['Birth date', profile.birthDate],
    ['University', profile.university],
    ['Blood group', profile.bloodGroup],
    ['Height', profile.height],
    ['Weight', profile.weight],
    ['Eye color', profile.eyeColor],
    ['Hair', profile.hair && [profile.hair.color, profile.hair.type].join(', ')],
  ]
  const { bank, company } = profile

  return (
    <section aria-label="User profile" className="space-y-4">
      <div className="media-row">
        {profile.image && <img src={profile.image} alt="" className="size-14 shrink-0 rounded-full bg-accent-muted object-cover" />}
        <h3 className="detail-heading">{profile.firstName} {profile.lastName}</h3>
      </div>
      {user.id > 0 && !extra && !error && <p role="status" className="muted-body-text">Loading profile…</p>}
      {error && (
        <div className="feedback-row">
          <p role="alert">{error}</p>
          <button type="button" className="button button-outline" onClick={() => { setError(''); setAttempt(attempt + 1) }}>Retry profile</button>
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
          <h4 className="mb-2 text-h4 font-semibold">Company</h4>
          <p className="font-medium">{company.name}</p>
          <p>{[company.title, company.department].filter(Boolean).join(' · ')}</p>
          {company.address && <p className="mt-1 text-text-muted">{formatUserAddress(company.address)}</p>}
        </section>
      )}
      {bank && (
        <section className="bordered-card text-body-sm">
          <h4 className="mb-2 text-h4 font-semibold">Bank card</h4>
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ['Card number', bank.cardNumber && `•••• ${bank.cardNumber.slice(-4)}`],
              ['Card type', bank.cardType],
              ['Expiration', bank.cardExpire],
              ['Currency', bank.currency],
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

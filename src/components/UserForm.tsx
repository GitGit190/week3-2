import { useTranslation } from 'react-i18next'
import { useId, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import type { UserInput, UserTableRow } from '@/type/user'
import Modal from './Modal'
import Input from './Input'
import SelectField from './SelectField'

const roleOptions = [
  { value: 'user', labelKey: 'roles.user' },
  { value: 'moderator', labelKey: 'roles.moderator' },
  { value: 'admin', labelKey: 'roles.admin' },
]

const schema = z.object({
  firstName: z.string().trim().min(1, 'validation.firstName'),
  lastName: z.string().trim().min(1, 'validation.lastName'),
  email: z.string().trim().pipe(z.email('validation.email')),
  username: z.string().trim().min(1, 'validation.username'),
  phone: z.string().trim().min(1, 'validation.phone'),
  age: z.number('validation.age').int('common:validation.wholeNumber').min(0, 'validation.ageRange'),
  gender: z.string().trim().min(1, 'validation.gender'),
  role: z.enum(['user', 'moderator', 'admin'], 'validation.role'),
  street: z.string().trim(),
  city: z.string().trim(),
  state: z.string().trim(),
  country: z.string().trim(),
  company: z.string().trim(),
  jobTitle: z.string().trim(),
  department: z.string().trim(),
})

type Fields = z.infer<typeof schema>

const fields = [
  { name: 'firstName', labelKey: 'fields.firstName' },
  { name: 'lastName', labelKey: 'fields.lastName' },
  { name: 'email', labelKey: 'fields.email', type: 'email' },
  { name: 'username', labelKey: 'fields.username' },
  { name: 'phone', labelKey: 'fields.phone', type: 'tel' },
  { name: 'age', labelKey: 'fields.age', type: 'number' },
  { name: 'gender', labelKey: 'fields.gender' },
  { name: 'role', labelKey: 'fields.role' },
  { name: 'street', labelKey: 'fields.street' },
  { name: 'city', labelKey: 'fields.city' },
  { name: 'state', labelKey: 'fields.state' },
  { name: 'country', labelKey: 'fields.country' },
  { name: 'company', labelKey: 'fields.companyName' },
  { name: 'jobTitle', labelKey: 'fields.jobTitle' },
  { name: 'department', labelKey: 'fields.department' },
] as const satisfies readonly { name: keyof Fields; labelKey: string; type?: string }[]

interface Props {
  user?: UserTableRow
  onSave: (input: UserInput) => Promise<void>
  onClose: () => void
}

export default function UserForm({ user, onSave, onClose }: Props) {
  const { t } = useTranslation(['users', 'common'])
  const roleId = useId()
  const [error, setError] = useState('')
  const { control, register, handleSubmit, setError: setFieldError, formState: { errors, isSubmitting } } = useForm<Fields>({
    defaultValues: {
      firstName: user?.firstName, lastName: user?.lastName, email: user?.email, username: user?.username,
      phone: user?.phone, age: user?.age, gender: user?.gender, role: user?.role ?? 'user',
      street: user?.address?.address, city: user?.address?.city, state: user?.address?.state, country: user?.address?.country,
      company: user?.company?.name, jobTitle: user?.company?.title, department: user?.company?.department,
    },
  })

  async function save(fields: Fields) {
    setError('')
    const result = schema.safeParse(fields)
    if (!result.success) {
      for (const issue of result.error.issues) {
        setFieldError(issue.path[0] as keyof Fields, { message: issue.message })
      }
      return
    }

    const { street, city, state, country, company, jobTitle, department, ...profile } = result.data
    try {
      await onSave({
        ...profile,
        address: { ...user?.address, address: street, city, state, country },
        company: { ...user?.company, name: company, title: jobTitle, department },
      })
      onClose()
    } catch {
      setError('errors.save')
    }
  }

  return (
    <Modal title={user ? t('actions.edit') : t('actions.add')} onClose={onClose} busy={isSubmitting}>
      <form noValidate onSubmit={handleSubmit(save)} className="space-y-4">
        <fieldset disabled={isSubmitting} className="grid gap-3 sm:grid-cols-2">
          {fields.map((field) => (
            <label key={field.name} htmlFor={field.name === 'role' ? roleId : undefined} className="grid gap-1.5 text-body-sm">
              <span>{t(field.labelKey)}</span>
              {field.name === 'role' ? (
                <Controller
                  name="role"
                  control={control}
                  render={({ field: { value, onChange, onBlur, ref } }) => (
                    <SelectField
                      id={roleId}
                      value={value}
                      options={roleOptions.map(({ value, labelKey }) => ({ value, label: t(labelKey) }))}
                      onValueChange={onChange}
                      onBlur={onBlur}
                      triggerRef={ref}
                      disabled={isSubmitting}
                      aria-invalid={!!errors.role}
                    />
                  )}
                />
              ) : field.name === 'age' ? (
                <input
                  className="field"
                  type="number"
                  aria-invalid={!!errors.age}
                  {...register('age', { valueAsNumber: true })}
                />
              ) : (
                <Input
                  type={'type' in field ? field.type : 'text'}
                  aria-invalid={!!errors[field.name]}
                  {...register(field.name)}
                />
              )}
              {errors[field.name] && <span role="alert" className="form-field-error">{t(errors[field.name]?.message ?? '')}</span>}
            </label>
          ))}
        </fieldset>
        {error && <p role="alert" className="form-error">{t(error)}</p>}
        <div className="form-actions">
          <button type="button" className="button button-outline" disabled={isSubmitting} onClick={onClose}>{t('common:actions.cancel')}</button>
          <button className="button button-primary" disabled={isSubmitting}>{isSubmitting ? t('common:actions.saving') : t('actions.save')}</button>
        </div>
      </form>
    </Modal>
  )
}

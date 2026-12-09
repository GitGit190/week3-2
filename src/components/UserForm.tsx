import { useId, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { apiError } from '@/axios/axios'
import type { UserInput, UserTableRow } from '@/type/user'
import Modal from './Modal'
import Input from './Input'
import SelectField from './SelectField'

const roleOptions = [
  { value: 'user', label: 'User' },
  { value: 'moderator', label: 'Moderator' },
  { value: 'admin', label: 'Admin' },
]

const schema = z.object({
  firstName: z.string().trim().min(1, 'Enter a first name.'),
  lastName: z.string().trim().min(1, 'Enter a last name.'),
  email: z.string().trim().pipe(z.email('Enter a valid email.')),
  username: z.string().trim().min(1, 'Enter a username.'),
  phone: z.string().trim().min(1, 'Enter a phone number.'),
  age: z.number('Enter an age.').int('Enter a whole number.').min(0, 'Enter a non-negative age.'),
  gender: z.string().trim().min(1, 'Enter a gender.'),
  role: z.enum(['user', 'moderator', 'admin']),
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
  { name: 'firstName', label: 'First name' },
  { name: 'lastName', label: 'Last name' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'username', label: 'Username' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'age', label: 'Age', type: 'number' },
  { name: 'gender', label: 'Gender' },
  { name: 'role', label: 'Role' },
  { name: 'street', label: 'Street address' },
  { name: 'city', label: 'City' },
  { name: 'state', label: 'State' },
  { name: 'country', label: 'Country' },
  { name: 'company', label: 'Company name' },
  { name: 'jobTitle', label: 'Job title' },
  { name: 'department', label: 'Department' },
] as const satisfies readonly { name: keyof Fields; label: string; type?: string }[]

interface Props {
  user?: UserTableRow
  onSave: (input: UserInput) => Promise<void>
  onClose: () => void
}

export default function UserForm({ user, onSave, onClose }: Props) {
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
    } catch (error) {
      setError(apiError(error, 'Could not save the user. Please try again.'))
    }
  }

  return (
    <Modal title={user ? 'Edit user' : 'Add user'} onClose={onClose} busy={isSubmitting}>
      <form noValidate onSubmit={handleSubmit(save)} className="space-y-4">
        <fieldset disabled={isSubmitting} className="grid gap-3 sm:grid-cols-2">
          {fields.map((field) => (
            <label key={field.name} htmlFor={field.name === 'role' ? roleId : undefined} className="grid gap-1.5 text-body-sm">
              <span>{field.label}</span>
              {field.name === 'role' ? (
                <Controller
                  name="role"
                  control={control}
                  render={({ field: { value, onChange, onBlur, ref } }) => (
                    <SelectField
                      id={roleId}
                      value={value}
                      options={roleOptions}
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
              {errors[field.name] && <span role="alert" className="form-field-error">{errors[field.name]?.message}</span>}
            </label>
          ))}
        </fieldset>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="button button-outline" disabled={isSubmitting} onClick={onClose}>Cancel</button>
          <button className="button button-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save user'}</button>
        </div>
      </form>
    </Modal>
  )
}

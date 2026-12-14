import { Trans, useTranslation } from 'react-i18next'
import './auth.css'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router-dom'
import { z } from 'zod'
import { useLoginMutation } from '@/services/authApi'
import Input from '@/components/Input'

const schema = z.object({
  username: z.string().trim().min(1, 'validation.username'),
  password: z.string().min(1, 'validation.password'),
})
type Credentials = z.infer<typeof schema>
const demo: Credentials = { username: 'emilys', password: 'emilyspass' }

function isInvalidCredentials(error: unknown) {
  if (!error || typeof error !== 'object' || !('status' in error)) return false
  return error.status === 401
    || (error.status === 400 && 'message' in error && error.message === 'Invalid credentials')
}

export default function SignIn() {
  const { t } = useTranslation('auth')
  const { state } = useLocation()
  const [login] = useLoginMutation()
  const [error, setError] = useState('')
  const { register, handleSubmit, reset, setError: setFieldError, formState: { errors, isSubmitting } } = useForm<Credentials>({
    defaultValues: { username: '', password: '' },
  })

  async function signIn(values: Credentials) {
    setError('')
    const result = schema.safeParse(values)
    if (!result.success) {
      for (const issue of result.error.issues) {
        setFieldError(issue.path[0] as keyof Credentials, { message: issue.message })
      }
      return
    }

    try {
      await login(result.data).unwrap()
    } catch (error) {
      setError(isInvalidCredentials(error) ? 'signIn.invalidCredentials' : 'signIn.failed')
    }
  }

  return (
    <section className="auth-form-panel">
      <h1 className="auth-form-title">{t('signIn.heading')}</h1>
      <p className="mt-1 muted-body-text">{t('signIn.description')}</p>
      {state?.signupName && <p role="status" className="mt-4 rounded-md bg-surface-soft p-3 text-body-sm">{t('signIn.signupComplete', { name: state.signupName })}</p>}
      <form noValidate onSubmit={handleSubmit(signIn)} className="auth-form">
        <label className="auth-form-field">
          <span>{t('fields.username')}</span>
          <Input placeholder={t('signIn.usernamePlaceholder')} autoComplete="username" aria-invalid={!!errors.username} {...register('username')} />
          {errors.username && <span role="alert" className="block form-field-error">{t(errors.username.message ?? '')}</span>}
        </label>
        <label className="auth-form-field">
          <span>{t('fields.password')}</span>
          <Input type="password" placeholder={t('fields.passwordPlaceholder')} autoComplete="current-password" aria-invalid={!!errors.password} {...register('password')} />
          {errors.password && <span role="alert" className="block form-field-error">{t(errors.password.message ?? '')}</span>}
        </label>
        {error && <p role="alert" className="form-error">{t(error)}</p>}
        <button className="button button-primary w-full" disabled={isSubmitting}>{isSubmitting ? t('signIn.submitting') : t('signIn.submit')}</button>
        <button className="button button-outline w-full" type="button" disabled={isSubmitting} onClick={() => { reset(demo); setError('') }}>{t('signIn.demo')}</button>
      </form>
      <p className="auth-form-footer muted-caption"><Trans ns="auth" i18nKey="signIn.signupLink" components={{ signup: <Link to="/signup" className="auth-form-link" /> }} /></p>
    </section>
  )
}

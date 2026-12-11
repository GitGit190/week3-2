import { Trans, useTranslation } from 'react-i18next'
import './auth.css'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import api from '@/axios/axios'
import Input from '@/components/Input'
import type { SignupResponse } from '@/type/auth'

const schema = z.object({
  fullName: z.string().trim().min(1, 'validation.fullName'),
  email: z.email('validation.email'),
  password: z.string().min(8, 'validation.passwordLength'),
})
type SignupFields = z.infer<typeof schema>

export default function SignUp() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { register, handleSubmit, setError: setFieldError, formState: { errors, isSubmitting } } = useForm<SignupFields>()

  async function signUp(values: SignupFields) {
    setError('')
    const result = schema.safeParse(values)
    if (!result.success) {
      for (const issue of result.error.issues) {
        setFieldError(issue.path[0] as keyof SignupFields, { message: issue.message })
      }
      return
    }

    const [firstName, ...lastName] = result.data.fullName.split(/\s+/)
    try {
      const { data } = await api.post<SignupResponse>('/users/add', {
        firstName, lastName: lastName.join(' '), email: result.data.email,
      })
      navigate('/signin', { state: { signupName: data.firstName } })
    } catch {
      setError('signUp.failed')
    }
  }

  return (
    <section className="auth-form-panel">
      <h1 className="auth-form-title">{t('signUp.heading')}</h1>
      <p className="mt-1 muted-body-text">{t('signUp.description')}</p>
      <form noValidate onSubmit={handleSubmit(signUp)} className="auth-form">
        <label className="auth-form-field">
          <span>{t('fields.fullName')}</span>
          <Input placeholder={t('signUp.namePlaceholder')} autoComplete="name" aria-invalid={!!errors.fullName} {...register('fullName')} />
          {errors.fullName && <span role="alert" className="block form-field-error">{t(errors.fullName.message ?? '')}</span>}
        </label>
        <label className="auth-form-field">
          <span>{t('fields.email')}</span>
          <Input type="email" placeholder={t('signUp.emailPlaceholder')} autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
          {errors.email && <span role="alert" className="block form-field-error">{t(errors.email.message ?? '')}</span>}
        </label>
        <div>
          <label htmlFor="signup-password" className="block text-body-sm font-medium">{t('fields.password')}</label>
          <div className="relative mt-1.5">
            <Input id="signup-password" className="pe-20" type={showPassword ? 'text' : 'password'} placeholder={t('signUp.passwordPlaceholder')} autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} />
            <button type="button" aria-controls="signup-password" className="absolute inset-y-0 inset-e-0 px-3 text-caption font-medium" onClick={() => setShowPassword(!showPassword)}>{showPassword ? t('signUp.hidePassword') : t('signUp.showPassword')}</button>
          </div>
          {errors.password && <p role="alert" className="mt-1 text-caption text-red-700">{t(errors.password.message ?? '')}</p>}
        </div>
        <p className="muted-caption">{t('signUp.demoNotice')}</p>
        {error && <p role="alert" className="form-error">{t(error)}</p>}
        <button className="button button-primary w-full" disabled={isSubmitting}>{isSubmitting ? t('signUp.submitting') : t('signUp.submit')}</button>
      </form>
      <p className="auth-form-footer muted-caption"><Trans ns="auth" i18nKey="signUp.signinLink" components={{ signin: <Link to="/signin" className="auth-form-link" /> }} /></p>
    </section>
  )
}

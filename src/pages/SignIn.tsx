import './auth.css'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import api, { apiError } from '@/axios/axios'
import Input from '@/components/Input'
import { sessionKey } from '@/layouts/AuthLayout'
import type { LoginResponse } from '@/type/auth'

const schema = z.object({
  username: z.string().trim().min(1, 'Enter your username.'),
  password: z.string().min(1, 'Enter your password.'),
})
type Credentials = z.infer<typeof schema>
const demo: Credentials = { username: 'emilys', password: 'emilyspass' }

export default function SignIn() {
  const navigate = useNavigate()
  const { state } = useLocation()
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
      const { data } = await api.post<LoginResponse>('/auth/login', result.data)
      sessionStorage.setItem(sessionKey, data.accessToken)
      navigate('/products', { replace: true })
    } catch (error) {
      setError(apiError(error, 'Could not sign in. Please try again.'))
    }
  }

  return (
    <section className="auth-form-panel">
      <h1 className="auth-form-title">Login</h1>
      <p className="mt-1 muted-body-text">Sign in to manage your products.</p>
      {state?.signupName && <p role="status" className="mt-4 rounded-md bg-surface-soft p-3 text-body-sm">Demo signup completed for {state.signupName}. Use the sample account below to sign in.</p>}
      <form noValidate onSubmit={handleSubmit(signIn)} className="auth-form">
        <label className="auth-form-field">
          <span>Username</span>
          <Input placeholder="Enter your username" autoComplete="username" aria-invalid={!!errors.username} {...register('username')} />
          {errors.username && <span role="alert" className="block form-field-error">{errors.username.message}</span>}
        </label>
        <label className="auth-form-field">
          <span>Password</span>
          <Input type="password" placeholder="Enter your password" autoComplete="current-password" aria-invalid={!!errors.password} {...register('password')} />
          {errors.password && <span role="alert" className="block form-field-error">{errors.password.message}</span>}
        </label>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="button button-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</button>
        <button className="button button-outline w-full" type="button" disabled={isSubmitting} onClick={() => { reset(demo); setError('') }}>Use demo account</button>
      </form>
      <p className="auth-form-footer muted-caption">Need an account? <Link to="/signup" className="auth-form-link">Sign up</Link></p>
    </section>
  )
}

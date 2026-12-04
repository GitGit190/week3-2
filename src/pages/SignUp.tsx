import './auth.css'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import api, { apiError } from '../axios/axios'
import type { SignupResponse } from '../type/auth'

const schema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.'),
  email: z.email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
})
type SignupFields = z.infer<typeof schema>

export default function SignUp() {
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
    } catch (error) {
      setError(apiError(error, 'Could not complete demo signup. Please try again.'))
    }
  }

  return (
    <section className="auth-form-panel">
      <h1 className="auth-form-title">Sign up</h1>
      <p className="mt-1 muted-body-text">Try creating a demo account.</p>
      <form noValidate onSubmit={handleSubmit(signUp)} className="auth-form">
        <label className="auth-form-field">
          <span>Full name</span>
          <input className="field" placeholder="Enter your full name" autoComplete="name" aria-invalid={!!errors.fullName} {...register('fullName')} />
          {errors.fullName && <span role="alert" className="block form-field-error">{errors.fullName.message}</span>}
        </label>
        <label className="auth-form-field">
          <span>Email address</span>
          <input className="field" type="email" placeholder="Enter your email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
          {errors.email && <span role="alert" className="block form-field-error">{errors.email.message}</span>}
        </label>
        <div>
          <label htmlFor="signup-password" className="block text-body-sm font-medium">Password</label>
          <div className="relative mt-1.5">
            <input id="signup-password" className="field pr-16" type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} />
            <button type="button" aria-controls="signup-password" className="absolute inset-y-0 right-0 px-3 text-caption font-medium" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
          {errors.password && <p role="alert" className="mt-1 text-caption text-red-700">{errors.password.message}</p>}
        </div>
        <p className="muted-caption">DummyJSON simulates signup. Use sample information and a demo password.</p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="button button-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Get started'}</button>
      </form>
      <p className="auth-form-footer muted-caption">Already have an account? <Link to="/signin" className="auth-form-link">Sign in</Link></p>
    </section>
  )
}

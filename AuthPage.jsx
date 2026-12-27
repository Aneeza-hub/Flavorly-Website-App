// Log in / Join Flavorly. This is a front-end demo: the account details are kept
// only in this browser. Real accounts and passwords need a backend.

import { useState } from 'react'
import { getRecipe } from '../data/catalog.js'
import { useApp } from '../context/AppContext.jsx'
import SafeImage from '../components/SafeImage.jsx'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup'
  const { login, signup, notify } = useApp()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const photo = getRecipe('chicken-biryani')

  const check = (field, current = values) => {
    const value = current[field].trim()
    if (field === 'name' && isSignup) return value.length < 2 ? 'Please enter your name.' : ''
    if (field === 'email') {
      if (!value) return 'Please enter your email address.'
      return emailPattern.test(value) ? '' : 'Enter a valid email, for example name@example.com.'
    }
    if (field === 'password') {
      if (!current.password) return 'Please enter a password.'
      return current.password.length < 8 ? 'Use at least 8 characters.' : ''
    }
    return ''
  }

  const fieldList = isSignup ? ['name', 'email', 'password'] : ['email', 'password']

  const change = (field, value) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (errors[field]) setErrors({ ...errors, [field]: check(field, next) })
  }

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    fieldList.forEach((field) => (found[field] = check(field)))
    setErrors(found)
    const firstBad = fieldList.find((field) => found[field])
    if (firstBad) {
      document.getElementById(`auth-${firstBad}`)?.focus()
      return
    }
            const name = isSignup ? values.name.trim() : values.email.split('@')[0]

        const result = isSignup
          ? signup({ name, email: values.email.trim() })
          : login({ email: values.email.trim() })

        if (!result.ok) {
          setErrors({ form: result.error })
          return
        }

        notify(isSignup ? `Welcome to Flavorly, ${name.split(' ')[0]}!` : 'Welcome back!')
        window.location.hash = '#/recipes'
          }

  const input = (field, label, type, autoComplete) => (
    <div className="field">
      <label htmlFor={`auth-${field}`}>{label}</label>
      <div className={field === 'password' ? 'password-wrap' : undefined}>
        <input
          id={`auth-${field}`}
          type={field === 'password' && showPassword ? 'text' : type}
          autoComplete={autoComplete}
          className={`field-input ${errors[field] ? 'has-error' : ''}`}
          value={values[field]}
          onChange={(event) => change(field, event.target.value)}
          onBlur={() => setErrors({ ...errors, [field]: check(field) })}
          aria-invalid={errors[field] ? 'true' : 'false'}
          aria-describedby={errors[field] ? `auth-error-${field}` : undefined}
        />
        {field === 'password' && (
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-pressed={showPassword}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {errors[field] && (
        <p className="field-error" id={`auth-error-${field}`} role="alert">{errors[field]}</p>
      )}
    </div>
  )

  return (
    <section className="auth">
      <div className="auth-photo">
        <SafeImage src={photo && photo.image} alt="" aria-hidden="true" loading="eager" />
      </div>
      <div className="auth-panel">
        <form className="auth-form" onSubmit={submit} noValidate aria-labelledby="auth-title">
          <p className="label">{isSignup ? 'Join Flavorly' : 'Welcome back'}</p>
          <h1 id="auth-title">{isSignup ? 'Create your account' : 'Log in to Flavorly'}</h1>
          <p className="hint">
            {isSignup
              ? 'Save your favourite recipes, plan your week and share your own dishes.'
              : 'Pick up where you left off.'}
          </p>

                {isSignup && input('name', 'Full name', 'text', 'name')}
                {errors.form && (
           <p className="field-error" role="alert">{errors.form}</p>
            )}
                {input('email', 'Email address', 'email', 'email')}
                {input('password', 'Password', 'password', isSignup ? 'new-password' : 'current-password')}

          <button type="submit" className="button button-primary button-large button-block">
            {isSignup ? 'Create account' : 'Log in'}
          </button>

          <p className="auth-switch">
            {isSignup ? (
              <>Already have an account? <a href="#/login" className="text-link">Log in</a></>
            ) : (
              <>New to Flavorly? <a href="#/signup" className="text-link">Join for free</a></>
            )}
          </p>
          <p className="hint">Demo only: details stay in this browser. Real accounts need a backend.</p>
        </form>
      </div>
    </section>
  )
}

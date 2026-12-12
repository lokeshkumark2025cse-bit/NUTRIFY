import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { extractErrorMessage, registerApi } from '../services/api'
import nutrifyHero from '../assets/nutrify-hero.jpg'
import './Login.css'

const registerSchema = z.object({
  Name: z
    .string()
    .trim()
    .min(3, 'Minimum 3 characters required'),
  Age: z.coerce
    .number({ invalid_type_error: 'Age is required' })
    .min(16, 'Age must be at least 16'),
  Email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  Password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
  Height: z.coerce
    .number({ invalid_type_error: 'Height is required' })
    .min(1, 'Height is required'),
  Weight: z.coerce
    .number({ invalid_type_error: 'Weight is required' })
    .min(1, 'Weight is required'),
})

function Register({ onSwitchToLogin }) {
  const [showPassword, setShowPassword] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  async function registerUser(userData) {
    setFeedback(null)

    try {
      const data = await registerApi(userData)

      if (data?.errors || data?.code === 11000) {
        setFeedback({
          type: 'error',
          message: 'Account could not be created. Email may already be registered.',
        })
        return
      }

      setFeedback({
        type: 'success',
        message: data?.message
          ? `${data.message}. You can now sign in.`
          : 'Account created successfully! You can now sign in.',
      })
      reset()
    } catch (err) {
      setFeedback({
        type: 'error',
        message: extractErrorMessage(
          err,
          'Registration failed. Please check your details and try again.'
        ),
      })
    }
  }

  return (
    <main className="login-page">
      <div className="login-shell">
        {/* LEFT COLUMN */}
        <section className="login-left-col" aria-label="Create account">
          <div className="login-main-card">
            <div className="login-card-inner">
              <div className="brand-badge">
                <span className="brand-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                  </svg>
                </span>
                <span>Nutrify</span>
              </div>

              <h1 className="login-heading">Create your account</h1>
              <p className="login-subtitle">
                Start your health journey and track meals, calories, and macros daily.
              </p>

              <form className="login-form" onSubmit={handleSubmit(registerUser)} noValidate>
                {/* NAME */}
                <div className="field-block">
                  <div className={`pill-input-wrap ${errors.Name ? 'has-error' : ''}`}>
                    <span className="input-icon-box" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      id="name"
                      aria-label="Full Name"
                      autoComplete="name"
                      placeholder="Full Name"
                      className="pill-input"
                      {...register('Name')}
                    />
                  </div>
                  {errors.Name && <p className="field-error">{errors.Name.message}</p>}
                </div>

                {/* EMAIL */}
                <div className="field-block">
                  <div className={`pill-input-wrap ${errors.Email ? 'has-error' : ''}`}>
                    <span className="input-icon-box" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <input
                      type="email"
                      id="reg-email"
                      aria-label="Email"
                      autoComplete="email"
                      placeholder="you@email.com"
                      className="pill-input"
                      {...register('Email')}
                    />
                  </div>
                  {errors.Email && <p className="field-error">{errors.Email.message}</p>}
                </div>

                {/* PASSWORD */}
                <div className="field-block">
                  <div className={`pill-input-wrap ${errors.Password ? 'has-error' : ''}`}>
                    <span className="input-icon-box" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="reg-password"
                      aria-label="Password"
                      autoComplete="new-password"
                      placeholder="Create Password"
                      className="pill-input"
                      {...register('Password')}
                    />
                    <button
                      type="button"
                      className="toggle-password-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                          <line x1="2" x2="22" y1="2" y2="22" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.Password && <p className="field-error">{errors.Password.message}</p>}
                </div>

                {/* AGE & HEIGHT & WEIGHT */}
                <div className="field-row-2">
                  <div className="field-block">
                    <div className={`pill-input-wrap ${errors.Age ? 'has-error' : ''}`}>
                      <span className="input-icon-box" aria-hidden="true">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                          <line x1="16" x2="16" y1="2" y2="6" />
                          <line x1="8" x2="8" y1="2" y2="6" />
                          <line x1="3" x2="21" y1="10" y2="10" />
                        </svg>
                      </span>
                      <input
                        type="number"
                        id="age"
                        aria-label="Age"
                        placeholder="Age"
                        className="pill-input"
                        {...register('Age')}
                      />
                    </div>
                    {errors.Age && <p className="field-error">{errors.Age.message}</p>}
                  </div>

                  <div className="field-block">
                    <div className={`pill-input-wrap ${errors.Height ? 'has-error' : ''}`}>
                      <span className="input-icon-box" aria-hidden="true">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 2v20" />
                          <path d="m8 6 4-4 4 4" />
                          <path d="m8 18 4 4 4-4" />
                        </svg>
                      </span>
                      <input
                        type="number"
                        id="height"
                        aria-label="Height in cm"
                        placeholder="Height (cm)"
                        className="pill-input"
                        {...register('Height')}
                      />
                    </div>
                    {errors.Height && <p className="field-error">{errors.Height.message}</p>}
                  </div>
                </div>

                <div className="field-block">
                  <div className={`pill-input-wrap ${errors.Weight ? 'has-error' : ''}`}>
                    <span className="input-icon-box" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 18h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2Z" />
                        <path d="M12 10v4" />
                      </svg>
                    </span>
                    <input
                      type="number"
                      id="weight"
                      aria-label="Weight in kg"
                      placeholder="Weight (kg)"
                      className="pill-input"
                      {...register('Weight')}
                    />
                  </div>
                  {errors.Weight && <p className="field-error">{errors.Weight.message}</p>}
                </div>

                {/* FEEDBACK MESSAGE */}
                {feedback && (
                  <div
                    className={`status-banner ${feedback.type}`}
                    role="status"
                    aria-live="polite"
                  >
                    <span>{feedback.message}</span>
                  </div>
                )}

                {/* REGISTER BUTTON */}
                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                  {isSubmitting && <span className="spinner" aria-hidden="true" />}
                  <span>{isSubmitting ? 'Creating Account...' : 'Sign Up'}</span>
                </button>
              </form>

              <p className="login-footer-note">
                Already have an account?
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={onSwitchToLogin}
                >
                  Login
                </button>
              </p>
            </div>
          </div>

          {/* BOTTOM COMMUNITY CARD */}
          <div className="community-card">
            <div className="community-left">
              <div className="avatar-stack" aria-hidden="true">
                <span className="avatar-dot">A</span>
                <span className="avatar-dot">M</span>
                <span className="avatar-dot">S</span>
              </div>
              <div>
                <p className="community-title">Already registered?</p>
                <p className="community-sub">Sign in to view your daily nutrition log</p>
              </div>
            </div>
            <button
              type="button"
              className="community-arrow-btn"
              onClick={onSwitchToLogin}
              aria-label="Go to sign in"
              title="Back to Login"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </button>
          </div>
        </section>

        {/* RIGHT SHOWCASE COLUMN */}
        <aside className="login-right-col" aria-label="Nutrify wellness preview">
          <img
            src={nutrifyHero}
            alt="Fresh organic greens, avocado, and berries arranged in a ceramic bowl"
            className="hero-artwork"
          />

          <div className="ribbon-strip" aria-hidden="true">
            Eat Mindfully &nbsp;✦&nbsp; Track Every Macro &nbsp;✦&nbsp; Fuel Your Body &nbsp;✦&nbsp; Live Better
          </div>

          <div className="glass-overlay-card">
            <div className="glass-pills">
              <div className="glass-pill">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2v20" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                <span>Macro Insights</span>
              </div>
              <div className="glass-pill">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                  <path d="M7 2v20" />
                  <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                </svg>
                <span>Daily Food Diary</span>
              </div>
            </div>
            <p className="glass-caption">
              Guiding You Through Your Daily Nutrition Journey.
            </p>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default Register

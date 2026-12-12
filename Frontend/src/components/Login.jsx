import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { extractErrorMessage, loginApi } from '../services/api'
import './Login.css'

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
})

// 3D food items: some nestled inside the bowl (y ~ +10px..+36px), others floating above it (y ~ -140px..-35px).
// On login success, all items scatter radially outward across the screen.
const BOWL_INGREDIENTS = [
  // Equal mix of rice and wheat grains inside bowl (4 rice + 4 wheat)
  { id: 'rice-1', kind: 'rice', rx: '-46px', ry: '26px', tx: '-44vw', ty: '-14vh', rot: '-38deg', delay: '0ms', size: 62, floating: false },
  { id: 'grain-1', kind: 'grain', rx: '-24px', ry: '20px', tx: '-38vw', ty: '-22vh', rot: '-48deg', delay: '20ms', size: 54, floating: false },
  { id: 'rice-2', kind: 'rice', rx: '-2px', ry: '30px', tx: '-14vw', ty: '42vh', rot: '22deg', delay: '30ms', size: 64, floating: false },
  { id: 'grain-2', kind: 'grain', rx: '22px', ry: '20px', tx: '22vw', ty: '32vh', rot: '54deg', delay: '40ms', size: 54, floating: false },
  { id: 'rice-3', kind: 'rice', rx: '44px', ry: '26px', tx: '26vw', ty: '28vh', rot: '42deg', delay: '35ms', size: 62, floating: false },
  { id: 'grain-3', kind: 'grain', rx: '-34px', ry: '12px', tx: '-48vw', ty: '24vh', rot: '-30deg', delay: '50ms', size: 52, floating: false },
  { id: 'rice-4', kind: 'rice', rx: '16px', ry: '13px', tx: '18vw', ty: '40vh', rot: '60deg', delay: '45ms', size: 56, floating: false },
  { id: 'grain-4', kind: 'grain', rx: '2px', ry: '14px', tx: '-8vw', ty: '-36vh', rot: '28deg', delay: '55ms', size: 52, floating: false },
  { id: 'pom-1', kind: 'pomegranate', rx: '-52px', ry: '8px', tx: '-54vw', ty: '28vh', rot: '-35deg', delay: '45ms', size: 44, floating: false },
  { id: 'pom-2', kind: 'pomegranate', rx: '46px', ry: '10px', tx: '28vw', ty: '18vh', rot: '36deg', delay: '65ms', size: 42, floating: false },
  { id: 'avocado', kind: 'avocado', rx: '-66px', ry: '-12px', tx: '-62vw', ty: '8vh', rot: '-44deg', delay: '30ms', size: 78, floating: false },
  { id: 'chicken', kind: 'chicken', rx: '64px', ry: '-4px', tx: '26vw', ty: '36vh', rot: '48deg', delay: '70ms', size: 58, floating: false },

  // Scattered slightly above the bowl
  { id: 'leaf-1', kind: 'leaf', rx: '-84px', ry: '-68px', tx: '-68vw', ty: '-26vh', rot: '-78deg', delay: '30ms', size: 64, floating: true },
  { id: 'leaf-2', kind: 'leaf', rx: '36px', ry: '-118px', tx: '-14vw', ty: '-46vh', rot: '32deg', delay: '55ms', size: 58, floating: true },
  { id: 'tomato', kind: 'tomato', rx: '74px', ry: '-74px', tx: '28vw', ty: '-34vh', rot: '58deg', delay: '40ms', size: 70, floating: true },
  { id: 'lemon', kind: 'lemon', rx: '12px', ry: '-54px', tx: '24vw', ty: '-12vh', rot: '72deg', delay: '60ms', size: 60, floating: true },
  { id: 'blueberry-1', kind: 'blueberry', rx: '-28px', ry: '-96px', tx: '-58vw', ty: '-40vh', rot: '-65deg', delay: '50ms', size: 48, floating: true },
  { id: 'blueberry-2', kind: 'blueberry', rx: '96px', ry: '-124px', tx: '30vw', ty: '-22vh', rot: '40deg', delay: '75ms', size: 42, floating: true },
  { id: 'blueberry-3', kind: 'blueberry', rx: '-98px', ry: '-122px', tx: '-46vw', ty: '-36vh', rot: '-50deg', delay: '80ms', size: 40, floating: true },
]

function FoodPieceGraphic({ kind, size }) {
  switch (kind) {
    case 'avocado':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="avo-skin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3c7a38" />
              <stop offset="65%" stopColor="#1e461d" />
              <stop offset="100%" stopColor="#0f2910" />
            </linearGradient>
            <radialGradient id="avo-flesh" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#d9f98b" />
              <stop offset="65%" stopColor="#99d447" />
              <stop offset="100%" stopColor="#5e9c27" />
            </radialGradient>
            <radialGradient id="avo-pit" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#b87a4b" />
              <stop offset="45%" stopColor="#7a4623" />
              <stop offset="100%" stopColor="#3d1e0c" />
            </radialGradient>
          </defs>
          <path d="M32 5C20 5 13 23 13 38c0 12 8.5 21 19 21s19-9 19-21C51 23 44 5 32 5Z" fill="url(#avo-skin)" />
          <path d="M32 9.5c-8.5 0-14.5 14.5-14.5 27.5 0 9.5 6.5 16.5 14.5 16.5s14.5-7 14.5-16.5C46.5 24 40.5 9.5 32 9.5Z" fill="url(#avo-flesh)" />
          <ellipse cx="32" cy="39.5" rx="9.5" ry="10" fill="rgba(25,55,15,0.28)" />
          <circle cx="32" cy="38.5" r="9" fill="url(#avo-pit)" />
          <ellipse cx="29" cy="35" rx="3" ry="2" transform="rotate(-25 29 35)" fill="rgba(255,255,255,0.45)" />
        </svg>
      )
    case 'tomato':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="tom-skin" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ff6b6b" />
              <stop offset="55%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
          {/* Whole 3D tomato body */}
          <ellipse cx="32" cy="34" rx="25" ry="23" fill="url(#tom-skin)" />
          {/* Glossy highlight */}
          <ellipse cx="23" cy="23" rx="6.5" ry="3.2" transform="rotate(-30 23 23)" fill="rgba(255,255,255,0.45)" />
          <circle cx="18" cy="29" r="1.8" fill="rgba(255,255,255,0.35)" />
          {/* Fresh green tomato calyx / leaves on top */}
          <path d="M32 13 C28 5, 20 7, 21 13 C25 12, 29 13, 32 15 C35 13, 39 12, 43 13 C44 7, 36 5, 32 13 Z" fill="#22c55e" />
          <path d="M32 14 C31 7, 33 4, 35 4" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M32 14 C27 14, 23 16, 21 18 M32 14 C37 14, 41 16, 43 18" stroke="#16a34a" strokeWidth="1.9" strokeLinecap="round" fill="none" />
        </svg>
      )
    case 'chicken':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="chk-meat" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="48%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#6b2b06" />
            </radialGradient>
            <linearGradient id="chk-bone" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="70%" stopColor="#e7e0cf" />
              <stop offset="100%" stopColor="#b8ad96" />
            </linearGradient>
          </defs>
          {/* Bone handle */}
          <g transform="rotate(-35 32 32)">
            <rect x="34" y="28" width="18" height="8" rx="4" fill="url(#chk-bone)" />
            <circle cx="52" cy="28" r="4.5" fill="url(#chk-bone)" />
            <circle cx="52" cy="36" r="4.5" fill="url(#chk-bone)" />
            {/* Drumstick meat */}
            <path d="M10 32 C10 20, 22 15, 33 20 C39 23, 41 28, 41 32 C41 36, 39 41, 33 44 C22 49, 10 44, 10 32 Z" fill="url(#chk-meat)" />
            {/* Crispy sear & glossy highlight */}
            <ellipse cx="22" cy="26" rx="7" ry="3.2" transform="rotate(-12 22 26)" fill="rgba(255,235,195,0.42)" />
            <circle cx="17" cy="35" r="2.2" fill="rgba(92,32,4,0.45)" />
            <circle cx="27" cy="37" r="1.8" fill="rgba(92,32,4,0.4)" />
          </g>
        </svg>
      )
    case 'lemon':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="lem-rind" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#a16207" />
            </radialGradient>
            <radialGradient id="lem-pulp" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="65%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </radialGradient>
          </defs>
          <ellipse cx="33" cy="35" rx="25" ry="24" fill="#854d0e" />
          <circle cx="32" cy="32" r="25" fill="url(#lem-rind)" />
          <circle cx="32" cy="32" r="21" fill="#fefce8" />
          <circle cx="32" cy="32" r="18.5" fill="url(#lem-pulp)" />
          <g stroke="#fefce8" strokeWidth="2.4" strokeLinecap="round">
            <line x1="32" y1="12" x2="32" y2="52" />
            <line x1="12" y1="32" x2="52" y2="32" />
            <line x1="18" y1="18" x2="46" y2="46" />
            <line x1="46" y1="18" x2="18" y2="46" />
          </g>
          <circle cx="32" cy="32" r="3" fill="#fefce8" />
        </svg>
      )
    case 'citrus':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="cit-rind" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fcd34d" />
              <stop offset="60%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
            <radialGradient id="cit-pulp" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fdba74" />
              <stop offset="65%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#c2410c" />
            </radialGradient>
          </defs>
          <ellipse cx="33" cy="35" rx="26" ry="25" fill="#9a3412" />
          <circle cx="32" cy="32" r="26" fill="url(#cit-rind)" />
          <circle cx="32" cy="32" r="22" fill="#fffbeb" />
          <circle cx="32" cy="32" r="19" fill="url(#cit-pulp)" />
          <g stroke="#fffbeb" strokeWidth="2.5" strokeLinecap="round">
            <line x1="32" y1="11" x2="32" y2="53" />
            <line x1="11" y1="32" x2="53" y2="32" />
            <line x1="17" y1="17" x2="47" y2="47" />
            <line x1="47" y1="17" x2="17" y2="47" />
          </g>
          <circle cx="32" cy="32" r="3.2" fill="#fffbeb" />
          <ellipse cx="24" cy="21" rx="8" ry="3.5" transform="rotate(-30 24 21)" fill="rgba(255,255,255,0.35)" />
        </svg>
      )
    case 'blueberry':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="bb-1" cx="32%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#91a7ff" />
              <stop offset="40%" stopColor="#4263eb" />
              <stop offset="100%" stopColor="#1e2a78" />
            </radialGradient>
            <radialGradient id="bb-2" cx="32%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#bac8ff" />
              <stop offset="42%" stopColor="#4c6ef5" />
              <stop offset="100%" stopColor="#22308c" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="22" r="12" fill="url(#bb-1)" />
          <circle cx="23" cy="37" r="14" fill="url(#bb-2)" />
          <circle cx="41" cy="35" r="13.5" fill="url(#bb-1)" />
          <ellipse cx="18" cy="31" rx="4" ry="2.4" transform="rotate(-30 18 31)" fill="rgba(255,255,255,0.55)" />
          <ellipse cx="36" cy="29" rx="3.5" ry="2" transform="rotate(-25 36 29)" fill="rgba(255,255,255,0.5)" />
          <ellipse cx="28" cy="17" rx="3" ry="1.8" transform="rotate(-25 28 17)" fill="rgba(255,255,255,0.45)" />
        </svg>
      )
    case 'leaf':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="leaf-3d" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#6ee787" />
              <stop offset="50%" stopColor="#238636" />
              <stop offset="100%" stopColor="#0f3d1a" />
            </linearGradient>
          </defs>
          <path d="M12 52C12 26 28 10 54 10c0 26-16 42-42 42Z" fill="url(#leaf-3d)" />
          <path d="M12 52C24 40 38 26 54 10c0 26-16 42-42 42Z" fill="rgba(7,31,13,0.28)" />
          <path d="M14 50C24 40 36 28 50 14" stroke="#a7f3d0" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M26 38l-2-10M35 29l-2-9M32 32l9 2" stroke="#86efac" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'pomegranate':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="pom-3d" cx="32%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="35%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
          <circle cx="22" cy="24" r="7.5" fill="url(#pom-3d)" />
          <circle cx="39" cy="22" r="7" fill="url(#pom-3d)" />
          <circle cx="31" cy="36" r="8" fill="url(#pom-3d)" />
          <circle cx="44" cy="40" r="6.5" fill="url(#pom-3d)" />
          <circle cx="19" cy="41" r="6.5" fill="url(#pom-3d)" />
          <circle cx="19.5" cy="21" r="2" fill="rgba(255,255,255,0.7)" />
          <circle cx="28.5" cy="33" r="2.2" fill="rgba(255,255,255,0.7)" />
          <circle cx="36.5" cy="19.5" r="1.8" fill="rgba(255,255,255,0.65)" />
        </svg>
      )
    case 'rice':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="rice-3d" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#ebe6d8" />
              <stop offset="100%" stopColor="#b5ae9d" />
            </linearGradient>
          </defs>
          <ellipse cx="18" cy="36" rx="4.5" ry="9.5" transform="rotate(-32 18 36)" fill="url(#rice-3d)" />
          <ellipse cx="30" cy="26" rx="4.5" ry="9.5" transform="rotate(18 30 26)" fill="url(#rice-3d)" />
          <ellipse cx="44" cy="34" rx="4.5" ry="9.5" transform="rotate(52 44 34)" fill="url(#rice-3d)" />
          <ellipse cx="26" cy="44" rx="4.5" ry="9" transform="rotate(75 26 44)" fill="url(#rice-3d)" />
          <ellipse cx="38" cy="42" rx="4.2" ry="9" transform="rotate(-15 38 42)" fill="url(#rice-3d)" />
          <ellipse cx="48" cy="22" rx="4" ry="8.5" transform="rotate(-48 48 22)" fill="url(#rice-3d)" />
          <ellipse cx="14" cy="24" rx="4" ry="8.5" transform="rotate(30 14 24)" fill="url(#rice-3d)" />
        </svg>
      )
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="oat-3d" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#d6a868" />
              <stop offset="100%" stopColor="#7c5222" />
            </linearGradient>
          </defs>
          <ellipse cx="24" cy="34" rx="8.5" ry="15.5" transform="rotate(-24 24 34)" fill="url(#oat-3d)" />
          <ellipse cx="38" cy="28" rx="8" ry="14.5" transform="rotate(20 38 28)" fill="url(#oat-3d)" />
          <ellipse cx="30" cy="44" rx="7" ry="12" transform="rotate(62 30 44)" fill="url(#oat-3d)" />
          <path d="M20 24c3 6 5 12 6 18M41 18c-2 6-3 12-5 18" stroke="#7c5222" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
  }
}

function Login({ onSwitchToRegister, onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [animPhase, setAnimPhase] = useState('idle') // 'idle' | 'scattering' | 'exiting'
  const [pendingToken, setPendingToken] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (!pendingToken) return undefined

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      const tReduced = setTimeout(() => onLoginSuccess?.(pendingToken), 260)
      return () => clearTimeout(tReduced)
    }

    const t1 = setTimeout(() => setAnimPhase('exiting'), 950)
    const t2 = setTimeout(() => onLoginSuccess?.(pendingToken), 1300)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [pendingToken, onLoginSuccess])

  async function loginUser(userCred) {
    if (animPhase !== 'idle') return
    setFeedback(null)

    try {
      const data = await loginApi(userCred)
      const token = data?.Token || data?.token

      if (token) {
        localStorage.setItem('token', token)
        localStorage.setItem('nutrify_user_email', userCred.email)
        setFeedback({
          type: 'success',
          message: 'Login successful! Preparing your dashboard...',
        })
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        setAnimPhase(prefersReduced ? 'exiting' : 'scattering')
        setPendingToken(token)
        return
      }

      if (typeof data === 'string') {
        setFeedback({ type: 'error', message: data })
        return
      }

      setFeedback({
        type: 'error',
        message: data?.message || 'Login failed. Please try again.',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: extractErrorMessage(err, 'Unable to connect to the server. Please try again.'),
      })
    }
  }

  const isAnimating = animPhase !== 'idle'

  return (
    <main className={`login-page phase-${animPhase}`}>
      <div className="login-shell">
        {/* LEFT COLUMN */}
        <section className="login-left-col" aria-label="Sign in">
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

              <h1 className="login-heading">Welcome to Nutrify</h1>
              <p className="login-subtitle">
                Track your daily meals, macros, and nutrition goals effortlessly in one place.
              </p>

              <form className="login-form" onSubmit={handleSubmit(loginUser)} noValidate>
                {/* EMAIL */}
                <div className="field-block">
                  <div className={`pill-input-wrap ${errors.email ? 'has-error' : ''}`}>
                    <span className="input-icon-box" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <input
                      type="email"
                      id="email"
                      aria-label="Email"
                      autoComplete="email"
                      placeholder="you@email.com"
                      className="pill-input"
                      disabled={isAnimating}
                      {...register('email')}
                    />
                  </div>
                  {errors.email && <p className="field-error">{errors.email.message}</p>}
                </div>

                {/* PASSWORD */}
                <div className="field-block">
                  <div className={`pill-input-wrap ${errors.password ? 'has-error' : ''}`}>
                    <span className="input-icon-box" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      aria-label="Password"
                      autoComplete="current-password"
                      placeholder="Password"
                      className="pill-input"
                      disabled={isAnimating}
                      {...register('password')}
                    />
                    <button
                      type="button"
                      className="toggle-password-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      disabled={isAnimating}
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
                  {errors.password && <p className="field-error">{errors.password.message}</p>}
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

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={isSubmitting || isAnimating}
                >
                  {(isSubmitting || isAnimating) && (
                    <span className="spinner" aria-hidden="true" />
                  )}
                  <span>
                    {isAnimating
                      ? 'Entering Nutrify...'
                      : isSubmitting
                        ? 'Signing in...'
                        : 'Login'}
                  </span>
                </button>
              </form>

              <p className="login-footer-note">
                New to Nutrify?
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={onSwitchToRegister}
                  disabled={isAnimating}
                >
                  Create an account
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
                <p className="community-title">Join 20k+ Health Trackers!</p>
                <p className="community-sub">Create your free nutrition profile today</p>
              </div>
            </div>
            <button
              type="button"
              className="community-arrow-btn"
              onClick={onSwitchToRegister}
              aria-label="Go to registration"
              title="Create an account"
              disabled={isAnimating}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </button>
          </div>
        </section>

        {/* RIGHT SHOWCASE COLUMN: 3D BOWL + 3D FOOD ITEMS ONLY (NO IMAGE, NO TEXT) */}
        <aside className="login-right-col" aria-label="3D Nutrify food bowl showcase">
          <div className="bowl-backdrop-glow" aria-hidden="true" />

          <div className="bowl-stage" aria-hidden="true">
            <svg className="ceramic-bowl" viewBox="0 0 260 155">
              <defs>
                <linearGradient id="bowl-body-3d" x1="12%" y1="0%" x2="88%" y2="100%">
                  <stop offset="0%" stopColor="#f5f4ef" />
                  <stop offset="50%" stopColor="#d2d0c7" />
                  <stop offset="100%" stopColor="#7a7c77" />
                </linearGradient>
                <radialGradient id="bowl-inner-3d" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#1b2620" />
                  <stop offset="72%" stopColor="#35463c" />
                  <stop offset="100%" stopColor="#c4c3ba" />
                </radialGradient>
              </defs>
              {/* Soft studio table shadow */}
              <ellipse cx="130" cy="142" rx="76" ry="12" fill="rgba(3, 8, 16, 0.65)" />
              {/* Bowl outer shell */}
              <path d="M24 54 C24 112, 68 138, 130 138 C192 138, 236 112, 236 54 Z" fill="url(#bowl-body-3d)" />
              {/* Bowl rim & interior */}
              <ellipse cx="130" cy="54" rx="106" ry="29" fill="#faf9f4" />
              <ellipse cx="130" cy="55" rx="96" ry="23" fill="url(#bowl-inner-3d)" />
            </svg>

            {BOWL_INGREDIENTS.map((piece) => (
              <span
                key={piece.id}
                className={`scatter-piece ${piece.floating ? 'is-floating' : ''}`}
                style={{
                  '--rx': piece.rx,
                  '--ry': piece.ry,
                  '--tx': piece.tx,
                  '--ty': piece.ty,
                  '--rot': piece.rot,
                  '--delay': piece.delay,
                }}
              >
                <FoodPieceGraphic kind={piece.kind} size={piece.size} />
              </span>
            ))}
          </div>
        </aside>
      </div>
    </main>
  )
}

export default Login

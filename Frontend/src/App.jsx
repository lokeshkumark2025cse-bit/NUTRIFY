import { useCallback, useEffect, useState } from 'react'
import Login from './components/Login'
import Register from './components/Register'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Foods from './pages/Foods'
import Admin from './pages/Admin'
import { decodeJwtUser, extractErrorMessage, fetchAllFoods } from './services/api'
import './styles/app.css'

function getAuthRoute() {
  return window.location.pathname === '/register' ? 'register' : 'login'
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '')
  const [authView, setAuthView] = useState(getAuthRoute)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [foods, setFoods] = useState([])
  const [foodsLoading, setFoodsLoading] = useState(false)
  const [foodsError, setFoodsError] = useState('')

  const user = decodeJwtUser(token)

  useEffect(() => {
    function handlePopState() {
      setAuthView(getAuthRoute())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('nutrify_user_email')
    setToken('')
    setFoods([])
    setActiveTab('dashboard')
    if (window.location.pathname !== '/login') {
      window.history.pushState({}, '', '/login')
    }
    setAuthView('login')
  }, [])

  const [foodsRefreshTick, setFoodsRefreshTick] = useState(0)

  const loadFoods = useCallback(() => {
    setFoodsRefreshTick((t) => t + 1)
  }, [])

  useEffect(() => {
    if (!token) return
    let active = true

    fetchAllFoods()
      .then((list) => {
        if (!active) return
        setFoods(list)
        setFoodsError('')
      })
      .catch((err) => {
        if (!active) return
        if (err?.response?.status === 401) {
          handleLogout()
          return
        }
        setFoodsError(extractErrorMessage(err, 'Failed to load food catalog.'))
      })
      .finally(() => {
        if (active) setFoodsLoading(false)
      })

    return () => {
      active = false
    }
  }, [token, foodsRefreshTick, handleLogout])

  function navigateAuth(nextView) {
    const path = nextView === 'register' ? '/register' : '/login'
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path)
    }
    setAuthView(nextView)
  }

  function handleLoginSuccess(newToken) {
    setToken(newToken)
    setActiveTab('dashboard')
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/')
    }
  }

  if (!user) {
    return authView === 'register' ? (
      <Register onSwitchToLogin={() => navigateAuth('login')} />
    ) : (
      <Login
        onSwitchToRegister={() => navigateAuth('register')}
        onLoginSuccess={handleLoginSuccess}
      />
    )
  }

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
      />

      {foodsError && (
        <div className="page-container" style={{ paddingBottom: 0 }}>
          <div className="status-banner error" role="alert">
            <span>{foodsError}</span>
          </div>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <Dashboard
          user={user}
          foods={foods}
          foodsLoading={foodsLoading}
          onOpenFoods={() => setActiveTab('foods')}
          onSessionExpired={handleLogout}
        />
      )}

      {activeTab === 'foods' && (
        <Foods
          user={user}
          foods={foods}
          foodsLoading={foodsLoading}
          onRefreshFoods={loadFoods}
          onTrackedNavigate={() => setActiveTab('dashboard')}
        />
      )}

      {activeTab === 'admin' && user.role === 'Admin' && (
        <Admin onFoodAdded={loadFoods} />
      )}
    </div>
  )
}

export default App

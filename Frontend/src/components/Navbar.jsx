function Navbar({ user, activeTab, onSelectTab, onLogout }) {
  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <button
          type="button"
          className="nav-brand"
          onClick={() => onSelectTab('dashboard')}
        >
          <span className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </span>
          <span>Nutrify</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => onSelectTab('dashboard')}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'foods' ? 'active' : ''}`}
            onClick={() => onSelectTab('foods')}
          >
            Foods
          </button>
          {user?.role === 'Admin' && (
            <button
              type="button"
              className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => onSelectTab('admin')}
            >
              Admin
            </button>
          )}
        </nav>

        <div className="nav-user-area">
          <div className="user-chip">
            <span>{user?.email || 'Account'}</span>
            <span className="role-pill">{user?.role || 'User'}</span>
          </div>
          <button type="button" className="nav-logout-btn" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar

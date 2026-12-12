
import { useEffect, useState } from 'react'
import App from './App'
import Login from './Login'
import ChangePassword from './ChangePassword'

const API = 'http://localhost:8080/api'

function AuthGate() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch(`${API}/auth/me`, {
          method: 'GET',
          credentials: 'include'
        })

        if (response.ok) {
          const data = await response.json()
          setUser(data)
        } else {
          setUser(null)
        }
      } catch (error) {
        console.error('Session check failed:', error)
        setUser(null)
      } finally {
        setChecking(false)
      }
    }

    checkSession()
  }, [])

  async function handleLogout() {
    setLoggingOut(true)

    try {
      await fetch(`${API}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      setUser(null)
      setShowChangePassword(false)
      setLoggingOut(false)
    }
  }

  if (checking) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loadingLogo}>✚</div>
        <h2>HMS AI</h2>
        <p>Checking your session...</p>
      </div>
    )
  }

  if (!user) {
    return <Login onLogin={setUser} />
  }

  const role = (user.role || '').toUpperCase()

  return (
    <>
      <div style={styles.sessionBar}>
        <span style={styles.userInfo}>
          <span style={styles.statusDot}>●</span>
          {user.username}
          <span style={styles.roleBadge}>{role}</span>
        </span>

        <button
          type="button"
          onClick={() => setShowChangePassword(true)}
          style={styles.changeButton}
        >
          Change Password
        </button>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          style={styles.logoutButton}
        >
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>

      <App user={{ ...user, role }} />

      {showChangePassword && (
        <ChangePassword
          onClose={() => setShowChangePassword(false)}
        />
      )}
    </>
  )
}

const styles = {
  loadingPage: {
    minHeight: '100vh',
    background: '#080d1c',
    color: '#f8fafc',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Arial, sans-serif'
  },
  loadingLogo: {
    width: '58px',
    height: '58px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '30px'
  },
  sessionBar: {
    position: 'fixed',
    top: '12px',
    right: '20px',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 12px',
    borderRadius: '10px',
    background: '#11182d',
    border: '1px solid #334155',
    color: '#e2e8f0',
    fontFamily: 'Arial, sans-serif',
    fontSize: '12px'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px'
  },
  statusDot: {
    color: '#22c55e'
  },
  roleBadge: {
    padding: '4px 8px',
    borderRadius: '5px',
    background: '#312e81',
    color: '#c4b5fd',
    fontWeight: 'bold'
  },
  changeButton: {
    padding: '8px 12px',
    border: '1px solid #64748b',
    borderRadius: '7px',
    background: '#1e293b',
    color: '#ffffff',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  logoutButton: {
    padding: '8px 13px',
    border: 'none',
    borderRadius: '7px',
    background: '#7c3aed',
    color: '#ffffff',
    cursor: 'pointer',
    fontWeight: 'bold'
  }
}

export default AuthGate


import { useState } from 'react'

const API = 'http://localhost:8080/api'

function ChangePassword({ onClose }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    setMessage('')
    setError('')

    if (newPassword.length < 8) {
      setError('New password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/change-password`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to change password.')
      }

      setMessage('Password changed successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <button
          type="button"
          onClick={onClose}
          style={styles.closeButton}
        >
          ×
        </button>

        <div style={styles.icon}>🔐</div>

        <h2 style={styles.heading}>Change Password</h2>

        <p style={styles.description}>
          Update your administrator account password.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            style={styles.input}
            required
          />

          <label style={styles.label}>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            style={styles.input}
            minLength={8}
            required
          />

          <label style={styles.label}>Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            style={styles.input}
            required
          />

          {error && (
            <div style={styles.error}>{error}</div>
          )}

          {message && (
            <div style={styles.success}>{message}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={styles.submitButton}
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        <p style={styles.note}>
          Use at least 8 characters for your new password.
        </p>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 3000,
    background: 'rgba(0, 0, 0, 0.75)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    fontFamily: 'Arial, sans-serif'
  },
  card: {
    width: '100%',
    maxWidth: '430px',
    position: 'relative',
    padding: '32px',
    borderRadius: '20px',
    border: '1px solid #334155',
    background: '#11182d',
    color: '#f8fafc',
    boxShadow: '0 25px 80px rgba(0,0,0,0.5)',
    boxSizing: 'border-box'
  },
  closeButton: {
    position: 'absolute',
    top: '12px',
    right: '16px',
    border: 'none',
    background: 'transparent',
    color: '#cbd5e1',
    fontSize: '28px',
    cursor: 'pointer'
  },
  icon: {
    fontSize: '36px',
    marginBottom: '12px'
  },
  heading: {
    margin: '0 0 8px',
    fontSize: '23px'
  },
  description: {
    color: '#94a3b8',
    fontSize: '13px',
    marginBottom: '24px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    marginTop: '16px',
    color: '#cbd5e1',
    fontSize: '13px',
    fontWeight: 'bold'
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '13px',
    border: '1px solid #334155',
    borderRadius: '9px',
    background: '#080d1c',
    color: '#ffffff',
    outline: 'none',
    fontSize: '14px'
  },
  submitButton: {
    width: '100%',
    marginTop: '24px',
    padding: '14px',
    border: 'none',
    borderRadius: '9px',
    background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
    color: 'white',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  error: {
    marginTop: '15px',
    padding: '11px',
    borderRadius: '8px',
    background: '#451a1a',
    color: '#fca5a5',
    fontSize: '13px'
  },
  success: {
    marginTop: '15px',
    padding: '11px',
    borderRadius: '8px',
    background: '#123524',
    color: '#86efac',
    fontSize: '13px'
  },
  note: {
    marginTop: '18px',
    color: '#94a3b8',
    fontSize: '11px',
    textAlign: 'center'
  }
}

export default ChangePassword

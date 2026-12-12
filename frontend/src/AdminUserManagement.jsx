
import { useEffect, useState } from 'react'

const API = 'http://localhost:8080/api'

function AdminUserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [resettingId, setResettingId] = useState(null)
  const [resetPassword, setResetPassword] = useState('')
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'DOCTOR'
  })

  const [editForm, setEditForm] = useState({
    username: '',
    role: 'DOCTOR'
  })

  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    })

    const responseText = await response.text()
    let data = null

    try {
      data = responseText ? JSON.parse(responseText) : null
    } catch {
      data = responseText
    }

    if (!response.ok) {
      const errorMessage =
        typeof data === 'object' && data !== null
          ? data.message || data.error || JSON.stringify(data)
          : data

      throw new Error(errorMessage || `Request failed: ${response.status}`)
    }

    return data
  }

  async function loadUsers() {
    setLoading(true)

    try {
      const data = await request(`${API}/admin/users`)
      setUsers(Array.isArray(data) ? data : [])
    } catch (error) {
      setMessage(`Could not load users: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()

    if (form.password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      await request(`${API}/admin/users`, {
        method: 'POST',
        body: JSON.stringify({
          username: form.username.trim(),
          password: form.password,
          role: form.role
        })
      })

      setMessage(`${form.role} account created successfully!`)

      setForm({
        username: '',
        password: '',
        role: 'DOCTOR'
      })

      await loadUsers()
    } catch (error) {
      setMessage(`Account creation failed: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  function startEditing(user) {
    setEditingId(user.id)

    setEditForm({
      username: user.username,
      role: user.role
    })

    setResettingId(null)
    setMessage('')
  }

  function cancelEditing() {
    setEditingId(null)

    setEditForm({
      username: '',
      role: 'DOCTOR'
    })
  }

  async function handleEditSubmit(event) {
    event.preventDefault()

    if (!editForm.username.trim()) {
      setMessage('Username is required.')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      await request(`${API}/admin/users/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify({
          username: editForm.username.trim(),
          role: editForm.role
        })
      })

      setMessage('Staff account updated successfully!')
      cancelEditing()
      await loadUsers()
    } catch (error) {
      setMessage(`Account update failed: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  function startPasswordReset(user) {
    setResettingId(user.id)
    setResetPassword('')
    setEditingId(null)
    setMessage('')
  }

  async function handlePasswordReset(userId) {
    if (resetPassword.length < 8) {
      setMessage('New password must contain at least 8 characters.')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to reset this staff account password?'
    )

    if (!confirmed) return

    setSaving(true)
    setMessage('')

    try {
      await request(`${API}/admin/users/${userId}/password`, {
        method: 'PUT',
        body: JSON.stringify({
          password: resetPassword
        })
      })

      setMessage('Password reset successfully! The new password is ready to use.')
      setResettingId(null)
      setResetPassword('')
    } catch (error) {
      setMessage(`Password reset failed: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(user) {
    if (user.role === 'ADMIN') {
      setMessage('ADMIN accounts cannot be deleted.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete the ${user.role} account "${user.username}"?`
    )

    if (!confirmed) return

    setDeletingId(user.id)
    setMessage('')

    try {
      await request(`${API}/admin/users/${user.id}`, {
        method: 'DELETE'
      })

      setMessage(`${user.username} account deleted successfully!`)
      await loadUsers()
    } catch (error) {
      setMessage(`Account deletion failed: ${error.message}`)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <section className="welcome-panel">
        <div>
          <span className="welcome-label">ADMINISTRATION</span>
          <h2>User Management</h2>
          <p>Create and manage hospital staff login accounts.</p>
        </div>

        <div className="welcome-symbol">♙</div>
      </section>

      {message && (
        <div className="message-box" role="status">
          {message}
        </div>
      )}

      <section className="form-section">
        <h2>Create Staff Account</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter username"
            value={form.username}
            onChange={event =>
              setForm({
                ...form,
                username: event.target.value
              })
            }
            minLength={3}
            required
          />

          <input
            type="password"
            placeholder="Enter password (minimum 8 characters)"
            value={form.password}
            onChange={event =>
              setForm({
                ...form,
                password: event.target.value
              })
            }
            minLength={8}
            required
          />

          <select
            value={form.role}
            onChange={event =>
              setForm({
                ...form,
                role: event.target.value
              })
            }
          >
            <option value="DOCTOR">DOCTOR</option>
            <option value="RECEPTIONIST">RECEPTIONIST</option>
          </select>

          <button type="submit" disabled={saving}>
            {saving ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      </section>

      <section className="table-section">
        <div className="section-heading">
          <div>
            <h2>Registered Staff Accounts ({users.length})</h2>
            <p>Staff usernames and assigned roles</p>
          </div>

          <button onClick={loadUsers} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {loading ? (
          <p className="empty-state">Loading staff accounts...</p>
        ) : users.length === 0 ? (
          <p className="empty-state">No staff accounts found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Role</th>
                <th>Account Type</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((staff, index) => (
                <tr key={staff.id ?? staff.username ?? index}>
                  <td>{staff.id ?? '—'}</td>

                  <td>
                    {editingId === staff.id ? (
                      <input
                        type="text"
                        value={editForm.username}
                        onChange={event =>
                          setEditForm({
                            ...editForm,
                            username: event.target.value
                          })
                        }
                        minLength={3}
                        required
                      />
                    ) : (
                      staff.username ?? '—'
                    )}
                  </td>

                  <td>
                    {editingId === staff.id ? (
                      <select
                        value={editForm.role}
                        onChange={event =>
                          setEditForm({
                            ...editForm,
                            role: event.target.value
                          })
                        }
                      >
                        <option value="DOCTOR">DOCTOR</option>
                        <option value="RECEPTIONIST">RECEPTIONIST</option>
                      </select>
                    ) : (
                      staff.role ?? '—'
                    )}
                  </td>

                  <td>
                    {staff.role === 'ADMIN'
                      ? 'Administrator'
                      : staff.role === 'DOCTOR'
                        ? 'Doctor'
                        : staff.role === 'RECEPTIONIST'
                          ? 'Receptionist'
                          : 'Staff'}
                  </td>

                  <td>
                    {staff.role === 'ADMIN' ? (
                      <span>Protected</span>
                    ) : (
                      <>
                        {editingId === staff.id ? (
                          <>
                            <button
                              type="button"
                              onClick={handleEditSubmit}
                              disabled={saving}
                            >
                              {saving ? 'Saving...' : 'Save'}
                            </button>

                            <button
                              type="button"
                              onClick={cancelEditing}
                              disabled={saving}
                            >
                              Cancel
                            </button>
                          </>
                        ) : resettingId === staff.id ? (
                          <div>
                            <input
                              type="password"
                              placeholder="New password (8+ characters)"
                              value={resetPassword}
                              onChange={event =>
                                setResetPassword(event.target.value)
                              }
                              minLength={8}
                            />

                            <button
                              type="button"
                              onClick={() => handlePasswordReset(staff.id)}
                              disabled={saving}
                            >
                              {saving ? 'Resetting...' : 'Save Password'}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setResettingId(null)
                                setResetPassword('')
                              }}
                              disabled={saving}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditing(staff)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => startPasswordReset(staff)}
                            >
                              Reset Password
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(staff)}
                              disabled={deletingId === staff.id}
                            >
                              {deletingId === staff.id
                                ? 'Deleting...'
                                : 'Delete'}
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}

export default AdminUserManagement


import { useEffect, useState } from 'react'
import './App.css'
import './HospitalAssistant.css'
import HospitalAssistant from './HospitalAssistant'
import HospitalCommandCenter from './HospitalCommandCenter'
import HospitalAlerts from './HospitalAlerts'
import SmartNotifications from './SmartNotifications'
import HospitalActivityMonitor from './HospitalActivityMonitor'
import AppointmentCalendar from './AppointmentCalendar'
import Reports from './Reports'
import AdminUserManagement from './AdminUserManagement'

const API = 'http://localhost:8080/api'

const currency = amount =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

function AnalyticsBar({ label, value, total, color = '#8b5cf6' }) {
  const percentage = total > 0 ? Math.min((value / total) * 100, 100) : 0

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 7,
        fontSize: 13
      }}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div style={{
        height: 9,
        borderRadius: 20,
        background: 'rgba(148,163,184,0.15)',
        overflow: 'hidden'
      }}>
        <div style={{
          width: `${percentage}%`,
          height: '100%',
          background: color,
          borderRadius: 20,
          transition: 'width 0.5s ease'
        }} />
      </div>
    </div>
  )
}

function App({ user = {} }) {
  const role = String(user.role || 'ADMIN').toUpperCase()

  const isAdmin = role === 'ADMIN'
  const isDoctor = role === 'DOCTOR'
  const isReceptionist = role === 'RECEPTIONIST'

  const canManagePatients = isAdmin || isReceptionist
  const canDeletePatients = isAdmin
  const canManageDoctors = isAdmin
  const canAccessBilling = isAdmin || isReceptionist

  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [bills, setBills] = useState([])

  const [activeSection, setActiveSection] = useState('Dashboard')
  const [message, setMessage] = useState('')
  const [dataLoading, setDataLoading] = useState(false)

  const [patientForm, setPatientForm] = useState({
    name: '', age: '', gender: '', phone: '', address: ''
  })

  const [doctorForm, setDoctorForm] = useState({
    name: '', specialization: '', phone: '', email: '', experience: ''
  })

  const [appointmentForm, setAppointmentForm] = useState({
    patientId: '',
    doctorId: '',
    appointmentDate: '',
    appointmentTime: '',
    status: 'BOOKED'
  })

  const [billingForm, setBillingForm] = useState({
    patientId: '',
    consultationFee: '',
    medicineCharges: '',
    billingDate: new Date().toISOString().slice(0, 10),
    paymentStatus: 'PENDING'
  })

  const [editingPatient, setEditingPatient] = useState(null)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [editingAppointment, setEditingAppointment] = useState(null)
  const [editingBill, setEditingBill] = useState(null)

  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(errorText || `Request failed: ${response.status}`)
    }

    if (response.status === 204) return null

    const text = await response.text()
    if (!text) return null

    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }

  async function loadData() {
    setDataLoading(true)

    try {
      const [patientData, doctorData, appointmentData, billingData] =
        await Promise.all([
          request(`${API}/patients`),
          request(`${API}/doctors`),
          request(`${API}/appointments`),
          canAccessBilling ? request(`${API}/billing`) : Promise.resolve([])
        ])

      setPatients(Array.isArray(patientData) ? patientData : [])
      setDoctors(Array.isArray(doctorData) ? doctorData : [])
      setAppointments(Array.isArray(appointmentData) ? appointmentData : [])
      setBills(Array.isArray(billingData) ? billingData : [])
    } catch (error) {
      console.error(error)
      setMessage('Could not load data. Please check the backend permissions.')
    } finally {
      setDataLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [role])

  function showMessage(text) {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3000)
  }

  const allMenuItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Patients', icon: '♙' },
    { name: 'Doctors', icon: '⚕' },
    { name: 'Appointments', icon: '▣' },
    { name: 'Calendar', icon: '▦' },
    { name: 'Billing', icon: '₹' },
    { name: 'Analytics', icon: '◫' },
    { name: 'Reports', icon: '▤' },
    { name: 'User Management', icon: '♙' },
    { name: 'Hospital Tools', icon: '✧' }
  ]

  const allowedSections = isAdmin
    ? allMenuItems.map(item => item.name)
    : isDoctor
      ? ['Dashboard', 'Patients', 'Doctors', 'Appointments', 'Calendar']
      : ['Dashboard', 'Patients', 'Doctors', 'Appointments', 'Calendar', 'Billing']

  const menuItems = allMenuItems.filter(item =>
    allowedSections.includes(item.name)
  )

  function navigate(section) {
    if (!allowedSections.includes(section)) return
    setActiveSection(section)
    setMessage('')
  }

  // PATIENT MANAGEMENT

  async function handlePatientSubmit(event) {
    event.preventDefault()

    const body = {
      ...patientForm,
      age: Number(patientForm.age)
    }

    try {
      if (editingPatient) {
        await request(`${API}/patients/${editingPatient.id}`, {
          method: 'PUT',
          body: JSON.stringify(body)
        })
        showMessage('Patient updated successfully!')
      } else {
        await request(`${API}/patients`, {
          method: 'POST',
          body: JSON.stringify(body)
        })
        showMessage('Patient registered successfully!')
      }

      setPatientForm({
        name: '', age: '', gender: '', phone: '', address: ''
      })
      setEditingPatient(null)
      await loadData()
    } catch (error) {
      showMessage(`Patient operation failed: ${error.message}`)
    }
  }

  function handlePatientEdit(patient) {
    setPatientForm({
      name: patient.name || '',
      age: patient.age ?? '',
      gender: patient.gender || '',
      phone: patient.phone || '',
      address: patient.address || ''
    })

    setEditingPatient(patient)
    navigate('Patients')
  }

  async function handlePatientDelete(id) {
    if (!canDeletePatients) return
    if (!window.confirm('Are you sure you want to delete this patient?')) return

    try {
      await request(`${API}/patients/${id}`, { method: 'DELETE' })
      showMessage('Patient deleted successfully!')
      await loadData()
    } catch (error) {
      showMessage(`Delete failed: ${error.message}`)
    }
  }

  // DOCTOR MANAGEMENT

  async function handleDoctorSubmit(event) {
    event.preventDefault()
    if (!canManageDoctors) return

    const body = {
      ...doctorForm,
      experience: Number(doctorForm.experience)
    }

    try {
      if (editingDoctor) {
        await request(`${API}/doctors/${editingDoctor.id}`, {
          method: 'PUT',
          body: JSON.stringify(body)
        })
        showMessage('Doctor updated successfully!')
      } else {
        await request(`${API}/doctors`, {
          method: 'POST',
          body: JSON.stringify(body)
        })
        showMessage('Doctor registered successfully!')
      }

      setDoctorForm({
        name: '', specialization: '', phone: '', email: '', experience: ''
      })
      setEditingDoctor(null)
      await loadData()
    } catch (error) {
      showMessage(`Doctor operation failed: ${error.message}`)
    }
  }

  function handleDoctorEdit(doctor) {
    if (!canManageDoctors) return

    setDoctorForm({
      name: doctor.name || '',
      specialization: doctor.specialization || '',
      phone: doctor.phone || '',
      email: doctor.email || '',
      experience: doctor.experience ?? ''
    })

    setEditingDoctor(doctor)
    navigate('Doctors')
  }

  async function handleDoctorDelete(id) {
    if (!canManageDoctors) return
    if (!window.confirm('Are you sure you want to delete this doctor?')) return

    try {
      await request(`${API}/doctors/${id}`, { method: 'DELETE' })
      showMessage('Doctor deleted successfully!')
      await loadData()
    } catch (error) {
      showMessage(`Delete failed: ${error.message}`)
    }
  }

  // APPOINTMENT MANAGEMENT

  
  // APPOINTMENT MANAGEMENT

  async function handleAppointmentSubmit(event) {
    event.preventDefault()

    if (isDoctor) return

    const body = {
      patient: { id: Number(appointmentForm.patientId) },
      doctor: { id: Number(appointmentForm.doctorId) },
      appointmentDateTime:
        `${appointmentForm.appointmentDate}T${appointmentForm.appointmentTime}`,
      status: appointmentForm.status
    }

    try {
      if (editingAppointment) {
        await request(`${API}/appointments/${editingAppointment.id}`, {
          method: 'PUT',
          body: JSON.stringify(body)
        })
        showMessage('Appointment updated successfully!')
      } else {
        await request(`${API}/appointments`, {
          method: 'POST',
          body: JSON.stringify(body)
        })
        showMessage('Appointment booked successfully!')
      }

      setAppointmentForm({
        patientId: '',
        doctorId: '',
        appointmentDate: '',
        appointmentTime: '',
        status: 'BOOKED'
      })

      setEditingAppointment(null)
      await loadData()
    } catch (error) {
      showMessage(`Appointment operation failed: ${error.message}`)
    }
  }

  function handleAppointmentEdit(appointment) {
    if (isDoctor) return

    const dateTime = appointment.appointmentDateTime || ''

    setAppointmentForm({
      patientId: appointment.patient?.id || '',
      doctorId: appointment.doctor?.id || '',
      appointmentDate: dateTime.slice(0, 10),
      appointmentTime: dateTime.slice(11, 16),
      status: appointment.status || 'BOOKED'
    })

    setEditingAppointment(appointment)
    navigate('Appointments')
  }

  async function handleAppointmentDelete(id) {
    if (isDoctor) return

    if (!window.confirm('Are you sure you want to delete this appointment?')) return

    try {
      await request(`${API}/appointments/${id}`, { method: 'DELETE' })
      showMessage('Appointment deleted successfully!')
      await loadData()
    } catch (error) {
      showMessage(`Appointment deletion failed: ${error.message}`)
    }
  }

  async function handleDoctorAppointmentStatus(appointmentId, status) {
    if (!isDoctor) return

    try {
      await request(`${API}/appointments/${appointmentId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      })

      showMessage('Appointment status updated successfully!')
      await loadData()
    } catch (error) {
      showMessage(`Status update failed: ${error.message}`)
    }
  }


  function handleAppointmentEdit(appointment) {
    const dateTime = appointment.appointmentDateTime || ''

    setAppointmentForm({
      patientId: appointment.patient?.id || '',
      doctorId: appointment.doctor?.id || '',
      appointmentDate: dateTime.slice(0, 10),
      appointmentTime: dateTime.slice(11, 16),
      status: appointment.status || 'BOOKED'
    })

    setEditingAppointment(appointment)
    navigate('Appointments')
  }

  async function handleAppointmentDelete(id) {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return

    try {
      await request(`${API}/appointments/${id}`, { method: 'DELETE' })
      showMessage('Appointment deleted successfully!')
      await loadData()
    } catch (error) {
      showMessage(`Appointment deletion failed: ${error.message}`)
    }
  }

  // BILLING MANAGEMENT

  async function handleBillingSubmit(event) {
    event.preventDefault()
    if (!canAccessBilling) return

    const consultationFee = Number(billingForm.consultationFee)
    const medicineCharges = Number(billingForm.medicineCharges)

    const body = {
      patient: { id: Number(billingForm.patientId) },
      consultationFee,
      medicineCharges,
      totalAmount: consultationFee + medicineCharges,
      billingDate: billingForm.billingDate,
      paymentStatus: billingForm.paymentStatus
    }

    try {
      if (editingBill) {
        await request(`${API}/billing/${editingBill.id}`, {
          method: 'PUT',
          body: JSON.stringify(body)
        })
        showMessage('Bill updated successfully!')
      } else {
        await request(`${API}/billing`, {
          method: 'POST',
          body: JSON.stringify(body)
        })
        showMessage('Bill generated successfully!')
      }

      setBillingForm({
        patientId: '',
        consultationFee: '',
        medicineCharges: '',
        billingDate: new Date().toISOString().slice(0, 10),
        paymentStatus: 'PENDING'
      })

      setEditingBill(null)
      await loadData()
    } catch (error) {
      showMessage(`Billing operation failed: ${error.message}`)
    }
  }

  function handleBillEdit(bill) {
    if (!canAccessBilling) return

    setBillingForm({
      patientId: bill.patient?.id || '',
      consultationFee: bill.consultationFee ?? '',
      medicineCharges: bill.medicineCharges ?? '',
      billingDate: bill.billingDate || '',
      paymentStatus: bill.paymentStatus || 'PENDING'
    })

    setEditingBill(bill)
    navigate('Billing')
  }

  async function handleBillDelete(id) {
    if (!canAccessBilling) return
    if (!window.confirm('Are you sure you want to delete this bill?')) return

    try {
      await request(`${API}/billing/${id}`, { method: 'DELETE' })
      showMessage('Bill deleted successfully!')
      await loadData()
    } catch (error) {
      showMessage(`Delete failed: ${error.message}`)
    }
  }

  // DASHBOARD CALCULATIONS

  const paidBills = bills.filter(
    bill => String(bill.paymentStatus || '').toUpperCase() === 'PAID'
  )

  const pendingBills = bills.filter(
    bill => String(bill.paymentStatus || '').toUpperCase() === 'PENDING'
  )

  const totalRevenue = bills.reduce(
    (sum, bill) => sum + Number(bill.totalAmount || 0), 0
  )

  const paidAmount = paidBills.reduce(
    (sum, bill) => sum + Number(bill.totalAmount || 0), 0
  )

  const pendingAmount = pendingBills.reduce(
    (sum, bill) => sum + Number(bill.totalAmount || 0), 0
  )

  const now = new Date()
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-')

  const todayAppointments = appointments.filter(
    appointment => appointment.appointmentDateTime?.slice(0, 10) === today
  )

  const recentAppointments = [...appointments]
    .sort((a, b) =>
      String(b.appointmentDateTime || '').localeCompare(
        String(a.appointmentDateTime || '')
      )
    )
    .slice(0, 5)

  const recentBills = [...bills]
    .sort((a, b) =>
      String(b.billingDate || '').localeCompare(String(a.billingDate || ''))
    )
    .slice(0, 5)

  const appointmentStatuses = [
    {
      label: 'Booked',
      value: appointments.filter(a =>
        String(a.status || '').toUpperCase() === 'BOOKED'
      ).length,
      color: '#8b5cf6'
    },
    {
      label: 'Confirmed',
      value: appointments.filter(a =>
        String(a.status || '').toUpperCase() === 'CONFIRMED'
      ).length,
      color: '#3b82f6'
    },
    {
      label: 'Completed',
      value: appointments.filter(a =>
        String(a.status || '').toUpperCase() === 'COMPLETED'
      ).length,
      color: '#10b981'
    },
    {
      label: 'Other',
      value: appointments.filter(a =>
        !['BOOKED', 'CONFIRMED', 'COMPLETED'].includes(
          String(a.status || '').toUpperCase()
        )
      ).length,
      color: '#f59e0b'
    }
  ]

  const maxDoctorExperience = Math.max(
    1,
    ...doctors.map(doctor => Number(doctor.experience || 0))
  )

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h2>HMS AI</h2>
            <span>HOSPITAL MANAGEMENT</span>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav>
          {menuItems.map(item => (
            <p
              key={item.name}
              className={activeSection === item.name ? 'active-menu' : ''}
              onClick={() => navigate(item.name)}
            >
              <span className="menu-icon">{item.icon}</span>
              {item.name}
            </p>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="online-indicator"></div>
          {role} dashboard
          <span>Connected interface</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div>
            <h1>
              {activeSection === 'Dashboard'
                ? 'Hospital Overview'
                : activeSection}
            </h1>
            <p>HMS AI / {activeSection.toUpperCase()}</p>
          </div>

          <div className="header-right">
            <div className="system-status">
              <span className="online-indicator"></span>
              {role} Portal
            </div>
            <div className="profile-icon">{role}</div>
          </div>
        </header>

        {message && <div className="message-box">{message}</div>}

        {/* DASHBOARD */}

        {activeSection === 'Dashboard' && (
          <>
            <section className="welcome-panel">
              <div>
                <span className="welcome-label">{role} PORTAL</span>
                <h2>Welcome to HMS AI</h2>
                <p>
                  {isAdmin
                    ? 'Manage hospital operations, patients, doctors, appointments and billing from one place.'
                    : isDoctor
                      ? 'View patient records and manage your hospital appointments.'
                      : 'Manage patient records, appointments and billing operations.'}
                </p>
              </div>
              <div className="welcome-symbol">✚</div>
            </section>

            <div className="section-heading">
              <div>
                <h2>Hospital Statistics</h2>
                <p>A quick view of your hospital records</p>
              </div>
              <button onClick={loadData} disabled={dataLoading}>
                {dataLoading ? '↻ Loading...' : '↻ Refresh'}
              </button>
            </div>

            <div className="cards">
              <div className="card stat-card">
                <div className="stat-top">
                  <span className="stat-icon purple">♙</span>
                  <span className="stat-label">PATIENTS</span>
                </div>
                <h2>{patients.length}</h2>
                <p>Registered patients</p>
              </div>

              <div className="card stat-card">
                <div className="stat-top">
                  <span className="stat-icon blue">⚕</span>
                  <span className="stat-label">DOCTORS</span>
                </div>
                <h2>{doctors.length}</h2>
                <p>Registered doctors</p>
              </div>

              <div className="card stat-card">
                <div className="stat-top">
                  <span className="stat-icon cyan">▣</span>
                  <span className="stat-label">APPOINTMENTS</span>
                </div>
                <h2>{appointments.length}</h2>
                <p>Total appointments</p>
              </div>

              {canAccessBilling && (
                <div className="card stat-card">
                  <div className="stat-top">
                    <span className="stat-icon pink">₹</span>
                    <span className="stat-label">COLLECTED</span>
                  </div>
                  <h2>{currency(paidAmount)}</h2>
                  <p>Paid bill amount</p>
                </div>
              )}
            </div>

            <div className="dashboard-grid" style={{ marginTop: 22 }}>
              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Today's Appointments</h2>
                    <p>Scheduled for {today}</p>
                  </div>
                  <button onClick={() => navigate('Appointments')}>
                    View All
                  </button>
                </div>

                <div className="appointment-highlight">
                  <div className="appointment-number">
                    {todayAppointments.length}
                  </div>
                  <div>
                    <h3>Appointments Today</h3>
                    <p>Scheduled in your hospital</p>
                  </div>
                </div>

                {todayAppointments.length === 0 ? (
                  <p className="empty-state">
                    No appointments scheduled for today.
                  </p>
                ) : (
                  <div className="mini-list">
                    {todayAppointments.slice(0, 5).map(appointment => (
                      <div className="mini-list-row" key={appointment.id}>
                        <div>
                          <strong>
                            {appointment.patient?.name || 'Patient'}
                          </strong>
                          <span>
                            {appointment.doctor?.name || 'Doctor'}
                          </span>
                          <span>
                            {appointment.appointmentDateTime?.slice(11, 16)}
                          </span>
                        </div>
                        <span className="status-pill">
                          {appointment.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {canAccessBilling && (
                <section className="dashboard-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Billing Summary</h2>
                      <p>Hospital financial overview</p>
                    </div>
                    <button onClick={() => navigate('Billing')}>
                      View Billing
                    </button>
                  </div>

                  <div className="revenue-total">
                    <span>Total Bill Amount</span>
                    <h2>{currency(totalRevenue)}</h2>
                  </div>

                  <div className="billing-row">
                    <span>Paid Amount</span>
                    <strong className="paid-text">
                      {currency(paidAmount)}
                    </strong>
                  </div>

                  <div className="billing-row">
                    <span>Pending Amount</span>
                    <strong className="pending-text">
                      {currency(pendingAmount)}
                    </strong>
                  </div>

                  <div className="billing-progress">
                    <div style={{
                      width: totalRevenue > 0
                        ? `${Math.min((paidAmount / totalRevenue) * 100, 100)}%`
                        : '0%'
                    }} />
                  </div>
                  <p className="billing-caption">
                    Payment collection progress
                  </p>
                </section>
              )}
            </div>

            <section className="dashboard-panel" style={{ marginTop: 22 }}>
              <div className="panel-heading">
                <div>
                  <h2>Recent Activity</h2>
                  <p>Latest appointment and billing records</p>
                </div>
                {isAdmin && (
                  <button onClick={() => navigate('Reports')}>
                    View Reports
                  </button>
                )}
              </div>

              <h3>Recent Appointments</h3>
              {recentAppointments.length === 0 ? (
                <p className="empty-state">
                  No appointment records available.
                </p>
              ) : (
                <div className="mini-list">
                  {recentAppointments.map(appointment => (
                    <div className="mini-list-row" key={appointment.id}>
                      <div>
                        <strong>
                          {appointment.patient?.name || 'Patient'}
                        </strong>
                        <span>
                          {appointment.doctor?.name || 'Doctor'}
                        </span>
                        <span>
                          {appointment.appointmentDateTime?.replace('T', ' ')}
                        </span>
                      </div>
                      <span className="status-pill">
                        {appointment.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {canAccessBilling && (
                <>
                  <h3 style={{ marginTop: 24 }}>Recent Bills</h3>
                  {recentBills.length === 0 ? (
                    <p className="empty-state">
                      No billing records available.
                    </p>
                  ) : (
                    <div className="mini-list">
                      {recentBills.map(bill => (
                        <div className="mini-list-row" key={bill.id}>
                          <div>
                            <strong>
                              {bill.patient?.name || 'Patient'}
                            </strong>
                            <span>
                              Bill #{bill.id} · {bill.billingDate}
                            </span>
                            <span>{currency(bill.totalAmount)}</span>
                          </div>
                          <span className="status-pill">
                            {bill.paymentStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        )}

        {/* PATIENTS */}

        {activeSection === 'Patients' && (
          <>
            {canManagePatients && (
              <section className="form-section">
                <h2>
                  {editingPatient ? 'Edit Patient' : 'Register Patient'}
                </h2>
                <form onSubmit={handlePatientSubmit}>
                  <input
                    placeholder="Patient Name"
                    value={patientForm.name}
                    onChange={e => setPatientForm({
                      ...patientForm,
                      name: e.target.value
                    })}
                    required
                  />

                  <input
                    type="number"
                    placeholder="Age"
                    value={patientForm.age}
                    onChange={e => setPatientForm({
                      ...patientForm,
                      age: e.target.value
                    })}
                    required
                  />

                  <select
                    value={patientForm.gender}
                    onChange={e => setPatientForm({
                      ...patientForm,
                      gender: e.target.value
                    })}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>

                  <input
                    placeholder="Phone"
                    value={patientForm.phone}
                    onChange={e => setPatientForm({
                      ...patientForm,
                      phone: e.target.value
                    })}
                    required
                  />

                  <input
                    placeholder="Address"
                    value={patientForm.address}
                    onChange={e => setPatientForm({
                      ...patientForm,
                      address: e.target.value
                    })}
                    required
                  />

                  <button type="submit">
                    {editingPatient ? 'Update Patient' : 'Register Patient'}
                  </button>

                  {editingPatient && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPatient(null)
                        setPatientForm({
                          name: '',
                          age: '',
                          gender: '',
                          phone: '',
                          address: ''
                        })
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </form>
              </section>
            )}

            <section className="table-section">
              <h2>Patient Records ({patients.length})</h2>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(patient => (
                    <tr key={patient.id}>
                      <td>{patient.id}</td>
                      <td>{patient.name}</td>
                      <td>{patient.age}</td>
                      <td>{patient.gender}</td>
                      <td>{patient.phone}</td>
                      <td>{patient.address}</td>
                      <td>
                        {canManagePatients && (
                          <button onClick={() => handlePatientEdit(patient)}>
                            Edit
                          </button>
                        )}
                        {canDeletePatients && (
                          <button onClick={() => handlePatientDelete(patient.id)}>
                            Delete
                          </button>
                        )}
                        {!canManagePatients && 'View only'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* DOCTORS */}

        {activeSection === 'Doctors' && (
          <>
            {canManageDoctors && (
              <section className="form-section">
                <h2>
                  {editingDoctor ? 'Edit Doctor' : 'Register Doctor'}
                </h2>
                <form onSubmit={handleDoctorSubmit}>
                  <input
                    placeholder="Doctor Name"
                    value={doctorForm.name}
                    onChange={e => setDoctorForm({
                      ...doctorForm,
                      name: e.target.value
                    })}
                    required
                  />

                  <input
                    placeholder="Specialization"
                    value={doctorForm.specialization}
                    onChange={e => setDoctorForm({
                      ...doctorForm,
                      specialization: e.target.value
                    })}
                    required
                  />

                  <input
                    placeholder="Phone"
                    value={doctorForm.phone}
                    onChange={e => setDoctorForm({
                      ...doctorForm,
                      phone: e.target.value
                    })}
                    required
                  />

                  <input
                    type="email"
                    placeholder="Email"
                    value={doctorForm.email}
                    onChange={e => setDoctorForm({
                      ...doctorForm,
                      email: e.target.value
                    })}
                    required
                  />

                  <input
                    type="number"
                    placeholder="Experience (years)"
                    value={doctorForm.experience}
                    onChange={e => setDoctorForm({
                      ...doctorForm,
                      experience: e.target.value
                    })}
                    required
                  />

                  <button type="submit">
                    {editingDoctor ? 'Update Doctor' : 'Register Doctor'}
                  </button>

                  {editingDoctor && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDoctor(null)
                        setDoctorForm({
                          name: '',
                          specialization: '',
                          phone: '',
                          email: '',
                          experience: ''
                        })
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </form>
              </section>
            )}

            <section className="table-section">
              <h2>Doctor Records ({doctors.length})</h2>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Specialization</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Experience</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map(doctor => (
                    <tr key={doctor.id}>
                      <td>{doctor.id}</td>
                      <td>{doctor.name}</td>
                      <td>{doctor.specialization}</td>
                      <td>{doctor.phone}</td>
                      <td>{doctor.email}</td>
                      <td>{doctor.experience} years</td>
                      <td>
                        {canManageDoctors && (
                          <button onClick={() => handleDoctorEdit(doctor)}>
                            Edit
                          </button>
                        )}
                        {canManageDoctors && (
                          <button onClick={() => handleDoctorDelete(doctor.id)}>
                            Delete
                          </button>
                        )}
                        {!canManageDoctors && 'View only'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* APPOINTMENTS */}

        {activeSection === 'Appointments' && (
          <>
            {!isDoctor && (
              <section className="form-section">
                <h2>
                  {editingAppointment ? 'Edit Appointment' : 'Book Appointment'}
                </h2>

                <form onSubmit={handleAppointmentSubmit}>
                  <select
                    value={appointmentForm.patientId}
                    onChange={e => setAppointmentForm({
                      ...appointmentForm,
                      patientId: e.target.value
                    })}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map(patient => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name} (ID: {patient.id})
                      </option>
                    ))}
                  </select>

                  <select
                    value={appointmentForm.doctorId}
                    onChange={e => setAppointmentForm({
                      ...appointmentForm,
                      doctorId: e.target.value
                    })}
                    required
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.specialization}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    value={appointmentForm.appointmentDate}
                    onChange={e => setAppointmentForm({
                      ...appointmentForm,
                      appointmentDate: e.target.value
                    })}
                    required
                  />

                  <input
                    type="time"
                    value={appointmentForm.appointmentTime}
                    onChange={e => setAppointmentForm({
                      ...appointmentForm,
                      appointmentTime: e.target.value
                    })}
                    required
                  />

                  <select
                    value={appointmentForm.status}
                    onChange={e => setAppointmentForm({
                      ...appointmentForm,
                      status: e.target.value
                    })}
                  >
                    <option value="BOOKED">BOOKED</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>

                  <button type="submit">
                    {editingAppointment ? 'Update Appointment' : 'Book Appointment'}
                  </button>

                  {editingAppointment && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAppointment(null)
                        setAppointmentForm({
                          patientId: '',
                          doctorId: '',
                          appointmentDate: '',
                          appointmentTime: '',
                          status: 'BOOKED'
                        })
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </form>
              </section>
            )}

            <section className="table-section">
              <h2>Appointment Records ({appointments.length})</h2>

              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map(appointment => (
                    <tr key={appointment.id}>
                      <td>{appointment.id}</td>
                      <td>{appointment.patient?.name || 'N/A'}</td>
                      <td>{appointment.doctor?.name || 'N/A'}</td>
                      <td>
                        {appointment.appointmentDateTime?.replace('T', ' ')}
                      </td>
                      <td>{appointment.status}</td>

                      <td>
                        {isDoctor ? (
                          <select
                            value={appointment.status || 'BOOKED'}
                            onChange={e => handleDoctorAppointmentStatus(
                              appointment.id,
                              e.target.value
                            )}
                          >
                            <option value="BOOKED">BOOKED</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="COMPLETED">COMPLETED</option>
                          </select>
                        ) : (
                          <>
                            <button
                              onClick={() => handleAppointmentEdit(appointment)}
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleAppointmentDelete(appointment.id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* CALENDAR */}

        {activeSection === 'Calendar' && (
          <AppointmentCalendar
            appointments={appointments}
            patients={patients}
            doctors={doctors}
            onNavigate={navigate}
          />
        )}

        {/* BILLING */}

        {canAccessBilling && activeSection === 'Billing' && (
          <>
            <section className="form-section">
              <h2>{editingBill ? 'Edit Bill' : 'Generate Bill'}</h2>

              <form onSubmit={handleBillingSubmit}>
                <select
                  value={billingForm.patientId}
                  onChange={e => setBillingForm({
                    ...billingForm,
                    patientId: e.target.value
                  })}
                  required
                >
                  <option value="">Select Patient</option>
                  {patients.map(patient => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name} (ID: {patient.id})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Consultation Fee"
                  value={billingForm.consultationFee}
                  onChange={e => setBillingForm({
                    ...billingForm,
                    consultationFee: e.target.value
                  })}
                  required
                />

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Medicine Charges"
                  value={billingForm.medicineCharges}
                  onChange={e => setBillingForm({
                    ...billingForm,
                    medicineCharges: e.target.value
                  })}
                  required
                />

                <input
                  type="date"
                  value={billingForm.billingDate}
                  onChange={e => setBillingForm({
                    ...billingForm,
                    billingDate: e.target.value
                  })}
                  required
                />

                <select
                  value={billingForm.paymentStatus}
                  onChange={e => setBillingForm({
                    ...billingForm,
                    paymentStatus: e.target.value
                  })}
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                </select>

                <div>
                  Total Amount: {currency(
                    Number(billingForm.consultationFee || 0) +
                    Number(billingForm.medicineCharges || 0)
                  )}
                </div>

                <button type="submit">
                  {editingBill ? 'Update Bill' : 'Generate Bill'}
                </button>

                {editingBill && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBill(null)
                      setBillingForm({
                        patientId: '',
                        consultationFee: '',
                        medicineCharges: '',
                        billingDate: new Date().toISOString().slice(0, 10),
                        paymentStatus: 'PENDING'
                      })
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </section>

            <section className="table-section">
              <h2>Billing Records ({bills.length})</h2>
              <table>
                <thead>
                  <tr>
                    <th>Bill ID</th>
                    <th>Patient</th>
                    <th>Consultation Fee</th>
                    <th>Medicine Charges</th>
                    <th>Total Amount</th>
                    <th>Billing Date</th>
                    <th>Payment Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.map(bill => (
                    <tr key={bill.id}>
                      <td>{bill.id}</td>
                      <td>{bill.patient?.name || 'N/A'}</td>
                      <td>{currency(bill.consultationFee)}</td>
                      <td>{currency(bill.medicineCharges)}</td>
                      <td>{currency(bill.totalAmount)}</td>
                      <td>{bill.billingDate}</td>
                      <td>{bill.paymentStatus}</td>
                      <td>
                        <button onClick={() => handleBillEdit(bill)}>
                          Edit
                        </button>
                        <button onClick={() => handleBillDelete(bill.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* ANALYTICS */}

        {isAdmin && activeSection === 'Analytics' && (
          <>
            <section className="welcome-panel">
              <div>
                <span className="welcome-label">HOSPITAL INTELLIGENCE</span>
                <h2>Hospital Analytics</h2>
                <p>
                  Financial and operational insights from your hospital records.
                </p>
              </div>
              <div className="welcome-symbol">◫</div>
            </section>

            <div className="cards">
              <div className="card stat-card">
                <span className="stat-label">TOTAL BILL VALUE</span>
                <h2>{currency(totalRevenue)}</h2>
                <p>All generated bills</p>
              </div>

              <div className="card stat-card">
                <span className="stat-label">COLLECTED REVENUE</span>
                <h2>{currency(paidAmount)}</h2>
                <p>{paidBills.length} paid bills</p>
              </div>

              <div className="card stat-card">
                <span className="stat-label">PENDING REVENUE</span>
                <h2>{currency(pendingAmount)}</h2>
                <p>{pendingBills.length} pending bills</p>
              </div>

              <div className="card stat-card">
                <span className="stat-label">AVERAGE BILL</span>
                <h2>
                  {currency(bills.length ? totalRevenue / bills.length : 0)}
                </h2>
                <p>Per generated bill</p>
              </div>
            </div>

            <div className="dashboard-grid" style={{ marginTop: 22 }}>
              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Appointment Status</h2>
                    <p>Appointment distribution</p>
                  </div>
                </div>

                {appointmentStatuses.map(item => (
                  <AnalyticsBar
                    key={item.label}
                    {...item}
                    total={appointments.length}
                  />
                ))}
              </section>

              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Payment Status</h2>
                    <p>Paid and pending bill distribution</p>
                  </div>
                </div>

                <AnalyticsBar
                  label="Paid bills"
                  value={paidBills.length}
                  total={bills.length}
                  color="#10b981"
                />

                <AnalyticsBar
                  label="Pending bills"
                  value={pendingBills.length}
                  total={bills.length}
                  color="#f59e0b"
                />

                <div className="billing-row">
                  <span>Collected</span>
                  <strong className="paid-text">{currency(paidAmount)}</strong>
                </div>

                <div className="billing-row">
                  <span>Outstanding</span>
                  <strong className="pending-text">
                    {currency(pendingAmount)}
                  </strong>
                </div>
              </section>
            </div>

            <div className="dashboard-grid" style={{ marginTop: 22 }}>
              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Doctor Experience</h2>
                    <p>Registered experience in years</p>
                  </div>
                </div>

                {doctors.length === 0 ? (
                  <p className="empty-state">
                    No doctor records available.
                  </p>
                ) : doctors.slice(0, 10).map(doctor => (
                  <AnalyticsBar
                    key={doctor.id}
                    label={doctor.name}
                    value={Number(doctor.experience || 0)}
                    total={maxDoctorExperience}
                    color="#3b82f6"
                  />
                ))}
              </section>

              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Hospital Statistics</h2>
                    <p>Database record counts</p>
                  </div>
                </div>

                <div className="billing-row">
                  <span>Patients</span>
                  <strong>{patients.length}</strong>
                </div>
                <div className="billing-row">
                  <span>Doctors</span>
                  <strong>{doctors.length}</strong>
                </div>
                <div className="billing-row">
                  <span>Appointments</span>
                  <strong>{appointments.length}</strong>
                </div>
                <div className="billing-row">
                  <span>Bills</span>
                  <strong>{bills.length}</strong>
                </div>
              </section>
            </div>
          </>
        )}

        {/* REPORTS */}

        {isAdmin && activeSection === 'Reports' && (
          <Reports
            patients={patients}
            doctors={doctors}
            appointments={appointments}
            bills={bills}
          />
        )}

        {/* USER MANAGEMENT */}

        {isAdmin && activeSection === 'User Management' && (
          <AdminUserManagement />
        )}

        {/* HOSPITAL TOOLS */}

        {isAdmin && activeSection === 'Hospital Tools' && (
          <>
            <section className="welcome-panel">
              <div>
                <span className="welcome-label">ADMINISTRATION TOOLS</span>
                <h2>Hospital Tools</h2>
                <p>
                  Alerts, notifications and administrative assistance in one place.
                </p>
              </div>
              <div className="welcome-symbol">✧</div>
            </section>

            <HospitalAlerts
              patients={patients}
              doctors={doctors}
              appointments={appointments}
              bills={bills}
              onNavigate={navigate}
            />

            <div style={{ marginTop: 22 }}>
              <SmartNotifications
                patients={patients}
                doctors={doctors}
                appointments={appointments}
                bills={bills}
                onNavigate={navigate}
              />
            </div>

            <div style={{ marginTop: 22 }}>
              <HospitalCommandCenter
                patients={patients}
                doctors={doctors}
                appointments={appointments}
                bills={bills}
                onNavigate={navigate}
              />
            </div>

            <div style={{ marginTop: 22 }}>
              <HospitalActivityMonitor
                patients={patients}
                doctors={doctors}
                appointments={appointments}
                bills={bills}
                onNavigate={navigate}
              />
            </div>
          </>
        )}
      </main>

      <HospitalAssistant />
    </div>
  )
}

export default App

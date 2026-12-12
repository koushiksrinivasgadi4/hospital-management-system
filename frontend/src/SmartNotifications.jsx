
import { useMemo } from 'react'

function SmartNotifications({
  patients = [],
  doctors = [],
  appointments = [],
  bills = [],
  onNavigate
}) {
  const notifications = useMemo(() => {
    const now = new Date()
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )

    const nextWeek = new Date(today)
    nextWeek.setDate(nextWeek.getDate() + 7)
    nextWeek.setHours(23, 59, 59, 999)

    const upcomingAppointments = appointments.filter(appointment => {
      if (!appointment.appointmentDateTime) return false

      const appointmentDate = new Date(appointment.appointmentDateTime)
      const status = String(appointment.status || '').toUpperCase()

      return (
        appointmentDate >= today &&
        appointmentDate <= nextWeek &&
        !['COMPLETED', 'CANCELLED'].includes(status)
      )
    })

    const pendingBills = bills.filter(
      bill =>
        String(bill.paymentStatus || '').toUpperCase() === 'PENDING'
    )

    const pendingAmount = pendingBills.reduce(
      (total, bill) => total + Number(bill.totalAmount || 0),
      0
    )

    const todayAppointments = upcomingAppointments.filter(appointment => {
      const date = new Date(appointment.appointmentDateTime)

      return date.toDateString() === today.toDateString()
    })

    const items = []

    if (upcomingAppointments.length > 0) {
      items.push({
        type: 'appointment',
        icon: '📅',
        title: 'Upcoming Appointments',
        description: `${upcomingAppointments.length} appointment(s) scheduled within the next 7 days.`,
        detail: `${todayAppointments.length} appointment(s) are scheduled today.`,
        action: 'View Appointments',
        section: 'Appointments',
        priority: 'HIGH'
      })
    }

    if (pendingBills.length > 0) {
      items.push({
        type: 'payment',
        icon: '💳',
        title: 'Payment Reminder',
        description: `${pendingBills.length} bill(s) are waiting for payment.`,
        detail: `Outstanding amount: ₹${pendingAmount.toLocaleString('en-IN')}`,
        action: 'View Billing',
        section: 'Billing',
        priority: 'HIGH'
      })
    }

    if (patients.length === 0) {
      items.push({
        type: 'system',
        icon: '👤',
        title: 'Patient Records Missing',
        description: 'No patients are currently registered.',
        detail: 'Register patients to start managing hospital records.',
        action: 'Register Patient',
        section: 'Patients',
        priority: 'MEDIUM'
      })
    }

    if (doctors.length === 0) {
      items.push({
        type: 'system',
        icon: '🩺',
        title: 'Doctor Records Missing',
        description: 'No doctors are currently registered.',
        detail: 'Add doctors to manage hospital appointments.',
        action: 'Add Doctor',
        section: 'Doctors',
        priority: 'MEDIUM'
      })
    }

    if (appointments.length === 0) {
      items.push({
        type: 'activity',
        icon: '📋',
        title: 'No Appointment Activity',
        description: 'No appointments have been recorded.',
        detail: 'Create an appointment to begin scheduling.',
        action: 'Create Appointment',
        section: 'Appointments',
        priority: 'LOW'
      })
    }

    if (bills.length === 0) {
      items.push({
        type: 'activity',
        icon: '🧾',
        title: 'No Billing Activity',
        description: 'No bills have been generated yet.',
        detail: 'Create a bill to start tracking hospital payments.',
        action: 'Create Bill',
        section: 'Billing',
        priority: 'LOW'
      })
    }

    if (items.length === 0) {
      items.push({
        type: 'success',
        icon: '✓',
        title: 'Everything Looks Good',
        description: 'No outstanding smart notifications were found.',
        detail: 'Your current hospital records have been checked.',
        action: 'View Dashboard',
        section: 'Dashboard',
        priority: 'NORMAL'
      })
    }

    return items
  }, [patients, doctors, appointments, bills])

  const colors = {
    appointment: '#60a5fa',
    payment: '#f59e0b',
    system: '#a78bfa',
    activity: '#38bdf8',
    success: '#10b981'
  }

  return (
    <section
      className="dashboard-panel"
      style={{ marginTop: 25 }}
    >
      <div className="panel-heading">
        <div>
          <h2>🤖 HMS AI Smart Notifications</h2>
          <p>
            Intelligent administrative updates from your hospital records
          </p>
        </div>

        <span className="status-pill">
          {notifications.length} NOTIFICATIONS
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 15
        }}
      >
        {notifications.map((notification, index) => {
          const color = colors[notification.type]

          return (
            <div
              key={`${notification.title}-${index}`}
              style={{
                padding: 18,
                borderRadius: 15,
                background: 'rgba(15, 23, 42, 0.65)',
                border: `1px solid ${color}55`,
                boxShadow: `0 0 15px ${color}12`,
                transition: 'transform 0.2s ease'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10
                }}
              >
                <span style={{ fontSize: 25 }}>
                  {notification.icon}
                </span>

                <span
                  style={{
                    color,
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: 1,
                    padding: '5px 9px',
                    borderRadius: 20,
                    border: `1px solid ${color}66`
                  }}
                >
                  {notification.priority}
                </span>
              </div>

              <h3 style={{ marginTop: 14, fontSize: 16 }}>
                {notification.title}
              </h3>

              <p
                style={{
                  fontSize: 13,
                  lineHeight: 1.6,
                  marginTop: 9
                }}
              >
                {notification.description}
              </p>

              <p
                style={{
                  fontSize: 12,
                  opacity: 0.7,
                  lineHeight: 1.5,
                  marginTop: 8
                }}
              >
                {notification.detail}
              </p>

              <button
                type="button"
                onClick={() => onNavigate?.(notification.section)}
                style={{
                  marginTop: 15,
                  padding: '9px 13px',
                  borderRadius: 8,
                  border: `1px solid ${color}77`,
                  background: `${color}18`,
                  color,
                  cursor: 'pointer',
                  fontWeight: 700
                }}
              >
                {notification.action} →
              </button>
            </div>
          )
        })}
      </div>

      <p
        style={{
          marginTop: 16,
          fontSize: 11,
          opacity: 0.6
        }}
      >
        Notifications are generated from existing hospital records.
        They provide administrative assistance and require staff review.
      </p>
    </section>
  )
}

export default SmartNotifications

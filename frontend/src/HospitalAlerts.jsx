
import { useMemo } from 'react'

function HospitalAlerts({
  patients = [],
  doctors = [],
  appointments = [],
  bills = [],
  onNavigate
}) {
  const alerts = useMemo(() => {
    const today = new Date()
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-')

    const overdueAppointments = appointments.filter(appointment =>
      appointment.appointmentDateTime &&
      appointment.appointmentDateTime.slice(0, 10) < todayString &&
      !['COMPLETED', 'CANCELLED'].includes(
        String(appointment.status || '').toUpperCase()
      )
    )

    const todayAppointments = appointments.filter(appointment =>
      appointment.appointmentDateTime?.slice(0, 10) === todayString &&
      !['COMPLETED', 'CANCELLED'].includes(
        String(appointment.status || '').toUpperCase()
      )
    )

    const pendingBills = bills.filter(bill =>
      String(bill.paymentStatus || '').toUpperCase() === 'PENDING'
    )

    const pendingAmount = pendingBills.reduce(
      (total, bill) => total + Number(bill.totalAmount || 0),
      0
    )

    const items = []

    if (pendingBills.length > 0) {
      items.push({
        type: 'warning',
        icon: '₹',
        title: 'Pending Payments',
        description: `${pendingBills.length} bill(s) have pending payments.`,
        detail: `Outstanding amount: ₹${pendingAmount.toLocaleString('en-IN')}`,
        action: 'View Billing',
        section: 'Billing'
      })
    }

    if (todayAppointments.length > 0) {
      items.push({
        type: 'info',
        icon: '▣',
        title: "Today's Appointments",
        description: `${todayAppointments.length} appointment(s) are scheduled today.`,
        detail: 'Check the appointment schedule.',
        action: 'View Appointments',
        section: 'Appointments'
      })
    }

    if (overdueAppointments.length > 0) {
      items.push({
        type: 'danger',
        icon: '!',
        title: 'Past Appointments',
        description: `${overdueAppointments.length} appointment(s) have a past date and are not marked completed or cancelled.`,
        detail: 'Review their status and update the records.',
        action: 'Review Appointments',
        section: 'Appointments'
      })
    }

    if (patients.length === 0) {
      items.push({
        type: 'info',
        icon: '♙',
        title: 'No Patient Records',
        description: 'There are currently no registered patients.',
        detail: 'Register a patient to begin managing hospital records.',
        action: 'Register Patient',
        section: 'Patients'
      })
    }

    if (doctors.length === 0) {
      items.push({
        type: 'info',
        icon: '⚕',
        title: 'No Doctor Records',
        description: 'There are currently no registered doctors.',
        detail: 'Add doctors to manage appointments.',
        action: 'Add Doctor',
        section: 'Doctors'
      })
    }

    if (items.length === 0) {
      items.push({
        type: 'success',
        icon: '✓',
        title: 'All Clear',
        description: 'No pending alerts were found in the current records.',
        detail: 'Your hospital records have been checked.',
        action: 'View Dashboard',
        section: 'Dashboard'
      })
    }

    return items
  }, [patients, doctors, appointments, bills])

  const styles = {
    warning: {
      background: 'rgba(245,158,11,0.10)',
      border: 'rgba(245,158,11,0.35)',
      color: '#f59e0b'
    },
    danger: {
      background: 'rgba(239,68,68,0.10)',
      border: 'rgba(239,68,68,0.35)',
      color: '#ef4444'
    },
    info: {
      background: 'rgba(59,130,246,0.10)',
      border: 'rgba(59,130,246,0.35)',
      color: '#60a5fa'
    },
    success: {
      background: 'rgba(16,185,129,0.10)',
      border: 'rgba(16,185,129,0.35)',
      color: '#10b981'
    }
  }

  return (
    <section className="dashboard-panel" style={{ marginTop: 25 }}>
      <div className="panel-heading">
        <div>
          <h2>Hospital Alerts Center</h2>
          <p>Automatic administrative alerts from hospital records</p>
        </div>

        <span className="status-pill">
          {alerts.length} ALERT{alerts.length !== 1 ? 'S' : ''}
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: 15
      }}>
        {alerts.map((alert, index) => {
          const style = styles[alert.type]

          return (
            <div
              key={`${alert.title}-${index}`}
              style={{
                padding: 17,
                borderRadius: 14,
                background: style.background,
                border: `1px solid ${style.border}`
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 12
              }}>
                <span style={{
                  width: 35,
                  height: 35,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 10,
                  background: style.background,
                  color: style.color,
                  fontSize: 19,
                  fontWeight: 700
                }}>
                  {alert.icon}
                </span>

                <strong>{alert.title}</strong>
              </div>

              <p style={{ fontSize: 13, lineHeight: 1.6 }}>
                {alert.description}
              </p>

              <p style={{
                fontSize: 12,
                opacity: 0.75,
                marginTop: 8,
                lineHeight: 1.5
              }}>
                {alert.detail}
              </p>

              <button
                type="button"
                onClick={() => onNavigate?.(alert.section)}
                style={{
                  marginTop: 14,
                  padding: '9px 13px',
                  borderRadius: 8,
                  border: `1px solid ${style.border}`,
                  background: 'transparent',
                  color: style.color,
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {alert.action} →
              </button>
            </div>
          )
        })}
      </div>

      <p style={{
        marginTop: 16,
        fontSize: 11,
        opacity: 0.65
      }}>
        Administrative information only. Alerts are calculated from existing
        hospital records and do not replace staff review.
      </p>
    </section>
  )
}

export default HospitalAlerts

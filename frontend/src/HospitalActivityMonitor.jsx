
import { useMemo } from 'react'

function HospitalActivityMonitor({
  patients = [],
  doctors = [],
  appointments = [],
  bills = [],
  onNavigate
}) {
  const currency = amount =>
    `₹${Number(amount || 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2
    })}`

  const paidBills = bills.filter(
    bill => String(bill.paymentStatus || '').toUpperCase() === 'PAID'
  )

  const pendingBills = bills.filter(
    bill => String(bill.paymentStatus || '').toUpperCase() === 'PENDING'
  )

  const totalRevenue = paidBills.reduce(
    (total, bill) => total + Number(bill.totalAmount || 0),
    0
  )

  const pendingRevenue = pendingBills.reduce(
    (total, bill) => total + Number(bill.totalAmount || 0),
    0
  )

  const recentPatients = useMemo(
    () => [...patients].sort((a, b) => Number(b.id || 0) - Number(a.id || 0)).slice(0, 5),
    [patients]
  )

  const recentAppointments = useMemo(
    () =>
      [...appointments]
        .sort(
          (a, b) =>
            new Date(b.appointmentDateTime || 0) -
            new Date(a.appointmentDateTime || 0)
        )
        .slice(0, 5),
    [appointments]
  )

  const recentBills = useMemo(
    () =>
      [...bills]
        .sort(
          (a, b) =>
            new Date(b.billingDate || 0) -
            new Date(a.billingDate || 0)
        )
        .slice(0, 5),
    [bills]
  )

  const getPatientName = patient => {
    if (!patient) return 'Unknown Patient'
    return typeof patient === 'object'
      ? patient.name || 'Unknown Patient'
      : patients.find(item => String(item.id) === String(patient))?.name || 'Unknown Patient'
  }

  const getDoctorName = doctor => {
    if (!doctor) return 'Unknown Doctor'
    return typeof doctor === 'object'
      ? doctor.name || 'Unknown Doctor'
      : doctors.find(item => String(item.id) === String(doctor))?.name || 'Unknown Doctor'
  }

  const formatDate = value => {
    if (!value) return 'Date unavailable'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return 'Date unavailable'

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const cardStyle = {
    padding: 20,
    borderRadius: 15,
    background: 'rgba(15, 23, 42, 0.75)',
    border: '1px solid rgba(129, 140, 248, 0.2)'
  }

  const headingStyle = {
    fontSize: 17,
    marginBottom: 15
  }

  const emptyStyle = {
    fontSize: 13,
    opacity: 0.6,
    padding: 12,
    textAlign: 'center'
  }

  const actionStyle = {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid rgba(129, 140, 248, 0.4)',
    background: 'rgba(99, 102, 241, 0.12)',
    color: '#a5b4fc',
    cursor: 'pointer',
    fontWeight: 600
  }

  return (
    <section className="dashboard-panel" style={{ marginTop: 25 }}>
      <div className="panel-heading">
        <div>
          <h2>🤖 HMS AI Activity Monitor</h2>
          <p>Live administrative activity and hospital performance</p>
        </div>

        <span className="status-pill">LIVE RECORDS</span>
      </div>

      {/* OVERVIEW CARDS */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 15
        }}
      >
        {[
          {
            title: 'Registered Patients',
            value: patients.length,
            icon: '👥',
            color: '#60a5fa',
            section: 'Patients'
          },
          {
            title: 'Total Doctors',
            value: doctors.length,
            icon: '🩺',
            color: '#a78bfa',
            section: 'Doctors'
          },
          {
            title: 'Appointments',
            value: appointments.length,
            icon: '📅',
            color: '#38bdf8',
            section: 'Appointments'
          },
          {
            title: 'Total Bills',
            value: bills.length,
            icon: '🧾',
            color: '#f59e0b',
            section: 'Billing'
          }
        ].map((item, index) => (
          <div
            key={index}
            style={{
              ...cardStyle,
              cursor: 'pointer'
            }}
            onClick={() => onNavigate?.(item.section)}
          >
            <div style={{ fontSize: 25 }}>{item.icon}</div>

            <p style={{ fontSize: 12, opacity: 0.7, marginTop: 12 }}>
              {item.title}
            </p>

            <h2 style={{ fontSize: 27, color: item.color, marginTop: 5 }}>
              {item.value}
            </h2>

            <p style={{ fontSize: 11, opacity: 0.55, marginTop: 5 }}>
              View records →
            </p>
          </div>
        ))}
      </div>

      {/* FINANCIAL OVERVIEW */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 15,
          marginTop: 18
        }}
      >
        <div style={cardStyle}>
          <p style={{ fontSize: 13, opacity: 0.7 }}>
            Collected Revenue
          </p>

          <h2 style={{ color: '#10b981', marginTop: 10 }}>
            {currency(totalRevenue)}
          </h2>

          <p style={{ fontSize: 12, opacity: 0.6, marginTop: 7 }}>
            {paidBills.length} paid bill(s)
          </p>
        </div>

        <div style={cardStyle}>
          <p style={{ fontSize: 13, opacity: 0.7 }}>
            Outstanding Payments
          </p>

          <h2 style={{ color: '#f59e0b', marginTop: 10 }}>
            {currency(pendingRevenue)}
          </h2>

          <p style={{ fontSize: 12, opacity: 0.6, marginTop: 7 }}>
            {pendingBills.length} pending bill(s)
          </p>
        </div>
      </div>

      {/* RECENT PATIENTS */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 18,
          marginTop: 20
        }}
      >
        <div style={cardStyle}>
          <h3 style={headingStyle}>👥 Recent Patient Records</h3>

          {recentPatients.length === 0 ? (
            <p style={emptyStyle}>No patient records available.</p>
          ) : (
            recentPatients.map(patient => (
              <div
                key={patient.id}
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <strong>{patient.name}</strong>

                <p style={{ fontSize: 12, opacity: 0.65, marginTop: 5 }}>
                  Patient ID: {patient.id} · Age: {patient.age}
                </p>
              </div>
            ))
          )}

          <button
            style={{ ...actionStyle, marginTop: 15 }}
            onClick={() => onNavigate?.('Patients')}
          >
            View All Patients →
          </button>
        </div>

        {/* RECENT APPOINTMENTS */}

        <div style={cardStyle}>
          <h3 style={headingStyle}>📅 Recent Appointments</h3>

          {recentAppointments.length === 0 ? (
            <p style={emptyStyle}>No appointments available.</p>
          ) : (
            recentAppointments.map(appointment => (
              <div
                key={appointment.id}
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <strong>
                  {getPatientName(appointment.patient)}
                </strong>

                <p style={{ fontSize: 12, opacity: 0.65, marginTop: 5 }}>
                  Doctor: {getDoctorName(appointment.doctor)}
                </p>

                <p style={{ fontSize: 11, opacity: 0.55, marginTop: 4 }}>
                  {formatDate(appointment.appointmentDateTime)}
                </p>

                <span
                  style={{
                    fontSize: 10,
                    color: '#60a5fa'
                  }}
                >
                  {appointment.status || 'UNSPECIFIED'}
                </span>
              </div>
            ))
          )}

          <button
            style={{ ...actionStyle, marginTop: 15 }}
            onClick={() => onNavigate?.('Appointments')}
          >
            View All Appointments →
          </button>
        </div>

        {/* RECENT BILLS */}

        <div style={cardStyle}>
          <h3 style={headingStyle}>🧾 Recent Billing Records</h3>

          {recentBills.length === 0 ? (
            <p style={emptyStyle}>No billing records available.</p>
          ) : (
            recentBills.map(bill => (
              <div
                key={bill.id}
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <strong>{getPatientName(bill.patient)}</strong>

                <p style={{ fontSize: 12, opacity: 0.65, marginTop: 5 }}>
                  Bill #{bill.id}
                </p>

                <p style={{ fontSize: 13, marginTop: 5 }}>
                  {currency(bill.totalAmount)}
                </p>

                <span
                  style={{
                    fontSize: 10,
                    color:
                      String(bill.paymentStatus).toUpperCase() === 'PAID'
                        ? '#10b981'
                        : '#f59e0b'
                  }}
                >
                  {bill.paymentStatus || 'UNKNOWN'}
                </span>
              </div>
            ))
          )}

          <button
            style={{ ...actionStyle, marginTop: 15 }}
            onClick={() => onNavigate?.('Billing')}
          >
            View All Bills →
          </button>
        </div>
      </div>

      <p style={{ fontSize: 11, opacity: 0.55, marginTop: 18 }}>
        Activity information is calculated from existing hospital database
        records. Patient and financial information should be accessed only
        by authorized hospital staff.
      </p>
    </section>
  )
}

export default HospitalActivityMonitor

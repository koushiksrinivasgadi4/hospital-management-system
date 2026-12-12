
import { useMemo, useState } from 'react'

function AppointmentCalendar({
  appointments = [],
  patients = [],
  doctors = [],
  onNavigate
}) {
  const [selectedDate, setSelectedDate] = useState(new Date())

  const year = selectedDate.getFullYear()
  const month = selectedDate.getMonth()

  const monthName = selectedDate.toLocaleString('en-IN', {
    month: 'long',
    year: 'numeric'
  })

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const appointmentsByDate = useMemo(() => {
    const grouped = {}

    appointments.forEach(appointment => {
      if (!appointment.appointmentDateTime) return

      const date = String(appointment.appointmentDateTime).slice(0, 10)

      if (!grouped[date]) grouped[date] = []

      grouped[date].push(appointment)
    })

    return grouped
  }, [appointments])

  const selectedDateString = [
    year,
    String(month + 1).padStart(2, '0'),
    String(selectedDate.getDate()).padStart(2, '0')
  ].join('-')

  const selectedAppointments =
    appointmentsByDate[selectedDateString] || []

  const getPatientName = patient => {
    if (!patient) return 'Unknown Patient'

    if (typeof patient === 'object') return patient.name || 'Unknown Patient'

    return patients.find(
      item => String(item.id) === String(patient)
    )?.name || 'Unknown Patient'
  }

  const getDoctorName = doctor => {
    if (!doctor) return 'Unknown Doctor'

    if (typeof doctor === 'object') return doctor.name || 'Unknown Doctor'

    return doctors.find(
      item => String(item.id) === String(doctor)
    )?.name || 'Unknown Doctor'
  }

  const changeMonth = amount => {
    setSelectedDate(
      new Date(year, month + amount, 1)
    )
  }

  const statusColor = status => {
    const value = String(status || '').toUpperCase()

    if (value === 'COMPLETED') return '#10b981'
    if (value === 'CANCELLED') return '#ef4444'
    if (value === 'CONFIRMED') return '#60a5fa'

    return '#f59e0b'
  }

  const cardStyle = {
    background: 'rgba(15, 23, 42, 0.75)',
    border: '1px solid rgba(129, 140, 248, 0.2)',
    borderRadius: 15,
    padding: 18
  }

  return (
    <section className="dashboard-panel" style={{ marginTop: 25 }}>
      <div className="panel-heading">
        <div>
          <h2>📅 HMS AI Appointment Calendar</h2>
          <p>Visual scheduling and daily appointment management</p>
        </div>

        <span className="status-pill">
          {appointments.length} APPOINTMENTS
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20
        }}
      >
        {/* CALENDAR */}

        <div style={cardStyle}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20
            }}
          >
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              style={navButton}
            >
              ←
            </button>

            <strong>{monthName}</strong>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              style={navButton}
            >
              →
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
              gap: 5,
              textAlign: 'center'
            }}
          >
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <strong
                key={day}
                style={{
                  fontSize: 11,
                  opacity: 0.6,
                  padding: '8px 0'
                }}
              >
                {day}
              </strong>
            ))}

            {Array.from({ length: firstDay }, (_, index) => (
              <div key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1

              const dateString = [
                year,
                String(month + 1).padStart(2, '0'),
                String(day).padStart(2, '0')
              ].join('-')

              const count = appointmentsByDate[dateString]?.length || 0

              const isSelected = day === selectedDate.getDate()

              const isToday =
                new Date().getFullYear() === year &&
                new Date().getMonth() === month &&
                new Date().getDate() === day

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() =>
                    setSelectedDate(new Date(year, month, day))
                  }
                  style={{
                    minHeight: 47,
                    borderRadius: 9,
                    border: isSelected
                      ? '1px solid #818cf8'
                      : isToday
                        ? '1px solid #10b981'
                        : '1px solid transparent',
                    background: isSelected
                      ? 'rgba(99,102,241,0.3)'
                      : 'rgba(255,255,255,0.035)',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: isSelected || isToday ? 800 : 500
                  }}
                >
                  <div>{day}</div>

                  {count > 0 && (
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: '#38bdf8',
                        margin: '3px auto 0'
                      }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div
            style={{
              display: 'flex',
              gap: 15,
              marginTop: 18,
              fontSize: 11,
              opacity: 0.7,
              flexWrap: 'wrap'
            }}
          >
            <span>🔵 Appointment scheduled</span>
            <span>🟢 Today</span>
          </div>
        </div>

        {/* DAILY APPOINTMENTS */}

        <div style={cardStyle}>
          <h3 style={{ fontSize: 17, marginBottom: 5 }}>
            Daily Schedule
          </h3>

          <p style={{ fontSize: 12, opacity: 0.65, marginBottom: 15 }}>
            {selectedDate.toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </p>

          <div
            style={{
              maxHeight: 390,
              overflowY: 'auto'
            }}
          >
            {selectedAppointments.length === 0 ? (
              <div style={emptyStyle}>
                No appointments scheduled for this date.
              </div>
            ) : (
              selectedAppointments.map(appointment => (
                <div
                  key={appointment.id}
                  style={{
                    padding: 13,
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.035)',
                    borderLeft: `3px solid ${statusColor(appointment.status)}`,
                    marginBottom: 11
                  }}
                >
                  <strong>
                    {getPatientName(appointment.patient)}
                  </strong>

                  <p style={smallText}>
                    Doctor: {getDoctorName(appointment.doctor)}
                  </p>

                  <p style={smallText}>
                    Time: {new Date(
                      appointment.appointmentDateTime
                    ).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>

                  <span
                    style={{
                      color: statusColor(appointment.status),
                      fontSize: 11,
                      fontWeight: 700
                    }}
                  >
                    {appointment.status || 'BOOKED'}
                  </span>
                </div>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.('Appointments')}
            style={{
              ...navButton,
              width: '100%',
              marginTop: 15
            }}
          >
            Manage Appointments →
          </button>
        </div>
      </div>

      <p style={{ fontSize: 11, opacity: 0.55, marginTop: 16 }}>
        Calendar information is displayed from existing appointment
        records. Always verify schedules with hospital staff.
      </p>
    </section>
  )
}

const navButton = {
  padding: '9px 13px',
  borderRadius: 8,
  border: '1px solid rgba(129,140,248,0.4)',
  background: 'rgba(99,102,241,0.15)',
  color: '#a5b4fc',
  cursor: 'pointer',
  fontWeight: 700
}

const smallText = {
  fontSize: 12,
  opacity: 0.7,
  marginTop: 6
}

const emptyStyle = {
  padding: 25,
  textAlign: 'center',
  fontSize: 13,
  opacity: 0.6
}

export default AppointmentCalendar


import { useMemo, useState } from 'react'

function HospitalCommandCenter({
  patients = [],
  doctors = [],
  appointments = [],
  bills = [],
  onNavigate
}) {
  const [command, setCommand] = useState('')
  const [response, setResponse] = useState(
    'Hello! I am your HMS AI administrative assistant. Select a command or type a question about your hospital records.'
  )

  const today = new Date()
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  const stats = useMemo(() => {
    const pendingBills = bills.filter(
      bill => String(bill.paymentStatus || '').toUpperCase() === 'PENDING'
    )

    const pendingAmount = pendingBills.reduce(
      (sum, bill) => sum + Number(bill.totalAmount || 0),
      0
    )

    const todayAppointments = appointments.filter(
      appointment =>
        appointment.appointmentDateTime?.slice(0, 10) === todayString
    )

    return {
      pendingBills: pendingBills.length,
      pendingAmount,
      todayAppointments: todayAppointments.length
    }
  }, [patients, doctors, appointments, bills, todayString])

  const quickCommands = [
    { label: 'Show patient count', command: 'How many patients are registered?' },
    { label: 'Show doctor count', command: 'How many doctors are registered?' },
    { label: "Today's appointments", command: 'How many appointments are scheduled today?' },
    { label: 'Pending payments', command: 'Show pending payments' },
    { label: 'Hospital summary', command: 'Give me the hospital summary' }
  ]

  function processCommand(value) {
    const question = value.trim().toLowerCase()

    if (!question) {
      setResponse('Please enter a command or select one of the suggestions.')
      return
    }

    let answer = ''

    if (question.includes('patient')) {
      answer = `There are ${patients.length} registered patient(s) in your hospital records.`

      if (question.includes('list') || question.includes('name')) {
        answer += patients.length
          ? ` Patient names: ${patients.map(p => p.name).filter(Boolean).join(', ')}.`
          : ' No patient records are available.'
      }
    } else if (question.includes('doctor')) {
      answer = `There are ${doctors.length} registered doctor(s) in your hospital records.`

      if (question.includes('list') || question.includes('name')) {
        answer += doctors.length
          ? ` Doctors: ${doctors.map(d => d.name).filter(Boolean).join(', ')}.`
          : ' No doctor records are available.'
      }
    } else if (
      question.includes('today') ||
      question.includes('appointment')
    ) {
      const todaysAppointments = appointments.filter(
        a => a.appointmentDateTime?.slice(0, 10) === todayString
      )

      answer = `There are ${todaysAppointments.length} appointment(s) scheduled for today.`

      if (todaysAppointments.length > 0) {
        answer += ' Details: ' + todaysAppointments.map(a =>
          `${a.patient?.name || 'Patient'} with ${a.doctor?.name || 'Doctor'} at ${a.appointmentDateTime?.slice(11, 16) || 'time unavailable'}`
        ).join('; ')
      }
    } else if (
      question.includes('pending') ||
      question.includes('unpaid')
    ) {
      const pending = bills.filter(
        b => String(b.paymentStatus || '').toUpperCase() === 'PENDING'
      )

      const amount = pending.reduce(
        (sum, b) => sum + Number(b.totalAmount || 0),
        0
      )

      answer = `${pending.length} bill(s) have pending payments. Total outstanding amount: ₹${amount.toLocaleString('en-IN')}.`
    } else if (
      question.includes('revenue') ||
      question.includes('billing') ||
      question.includes('bill')
    ) {
      const total = bills.reduce(
        (sum, b) => sum + Number(b.totalAmount || 0),
        0
      )

      const paid = bills
        .filter(b => String(b.paymentStatus || '').toUpperCase() === 'PAID')
        .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0)

      answer = `There are ${bills.length} generated bill(s). Total bill amount: ₹${total.toLocaleString('en-IN')}. Paid amount: ₹${paid.toLocaleString('en-IN')}.`
    } else if (
      question.includes('summary') ||
      question.includes('overview') ||
      question.includes('hospital')
    ) {
      answer = `Hospital summary: ${patients.length} patients, ${doctors.length} doctors, ${appointments.length} appointments and ${bills.length} bills. There are ${stats.pendingBills} pending bill(s), worth ₹${stats.pendingAmount.toLocaleString('en-IN')}.`
    } else {
      answer = 'I can answer questions about patients, doctors, appointments, billing, pending payments and hospital statistics. Try one of the suggested commands.'
    }

    setResponse(answer)
    setCommand('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    processCommand(command)
  }

  return (
    <section
      className="dashboard-panel"
      style={{
        marginTop: 24,
        padding: 22,
        border: '1px solid rgba(139,92,246,0.35)',
        background: 'linear-gradient(135deg, rgba(30,27,75,0.65), rgba(15,23,42,0.95))'
      }}
    >
      <div className="panel-heading">
        <div>
          <span style={{
            fontSize: 11,
            letterSpacing: 2,
            color: '#a78bfa',
            fontWeight: 700
          }}>
            HMS AI COMMAND CENTER
          </span>
          <h2 style={{ marginTop: 7 }}>Smart Hospital Assistant</h2>
          <p>Ask questions about your hospital administration records.</p>
        </div>

        <span className="status-pill">● SYSTEM READY</span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 12,
        margin: '20px 0'
      }}>
        {[
          { label: 'PATIENTS', value: patients.length, color: '#a78bfa' },
          { label: 'DOCTORS', value: doctors.length, color: '#60a5fa' },
          { label: 'TODAY', value: stats.todayAppointments, color: '#22d3ee' },
          { label: 'PENDING BILLS', value: stats.pendingBills, color: '#fbbf24' }
        ].map(item => (
          <div key={item.label} style={{
            padding: 15,
            borderRadius: 12,
            background: 'rgba(148,163,184,0.08)',
            border: '1px solid rgba(148,163,184,0.14)'
          }}>
            <span style={{ fontSize: 10, letterSpacing: 1, opacity: 0.7 }}>
              {item.label}
            </span>
            <h2 style={{ color: item.color, margin: '8px 0 0' }}>
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      <div style={{
        padding: 17,
        borderRadius: 12,
        background: 'rgba(15,23,42,0.8)',
        border: '1px solid rgba(139,92,246,0.2)',
        marginBottom: 16
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 12
        }}>
          <span style={{
            width: 32,
            height: 32,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 10,
            background: 'rgba(139,92,246,0.2)',
            color: '#c4b5fd'
          }}>
            ✦
          </span>
          <strong>HMS AI Response</strong>
        </div>

        <p style={{ fontSize: 14, lineHeight: 1.8 }}>
          {response}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10
        }}
      >
        <input
          value={command}
          onChange={event => setCommand(event.target.value)}
          placeholder="Ask HMS AI about your hospital..."
          style={{
            flex: '1 1 240px',
            minWidth: 0,
            padding: 13,
            borderRadius: 10,
            background: 'rgba(15,23,42,0.9)',
            border: '1px solid rgba(139,92,246,0.35)',
            color: 'inherit'
          }}
        />

        <button type="submit">
          Ask HMS AI →
        </button>
      </form>

      <div style={{ marginTop: 20 }}>
        <p style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 1,
          marginBottom: 12,
          opacity: 0.7
        }}>
          SUGGESTED COMMANDS
        </p>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 9
        }}>
          {quickCommands.map(item => (
            <button
              type="button"
              key={item.label}
              onClick={() => processCommand(item.command)}
              style={{
                padding: '9px 12px',
                borderRadius: 20,
                background: 'rgba(139,92,246,0.12)',
                border: '1px solid rgba(139,92,246,0.3)',
                color: 'inherit',
                cursor: 'pointer',
                fontSize: 12
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{
        marginTop: 18,
        display: 'flex',
        flexWrap: 'wrap',
        gap: 10
      }}>
        <button type="button" onClick={() => onNavigate?.('Patients')}>
          ♙ Patients
        </button>
        <button type="button" onClick={() => onNavigate?.('Appointments')}>
          ▣ Appointments
        </button>
        <button type="button" onClick={() => onNavigate?.('Billing')}>
          ₹ Billing
        </button>
        <button type="button" onClick={() => onNavigate?.('Reports')}>
          ▤ Reports
        </button>
      </div>

      <p style={{
        fontSize: 11,
        opacity: 0.6,
        marginTop: 18
      }}>
        This assistant uses existing hospital records and predefined
        administrative responses. It does not provide medical advice.
      </p>
    </section>
  )
}

export default HospitalCommandCenter

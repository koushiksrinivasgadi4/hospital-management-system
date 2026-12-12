
import { useEffect, useRef, useState } from 'react'
import './HospitalAssistant.css'

function HospitalAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [bills, setBills] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(false)
  const [error, setError] = useState('')

  const messagesEndRef = useRef(null)

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am HMS AI Assistant. I can help you explore your hospital records. Try one of the suggested questions below.'
    }
  ])

  const loadHospitalData = async () => {
    setDataLoading(true)
    setError('')

    try {
      const responses = await Promise.all([
        fetch('http://localhost:8080/api/patients'),
        fetch('http://localhost:8080/api/doctors'),
        fetch('http://localhost:8080/api/appointments'),
        fetch('http://localhost:8080/api/billing')
      ])

      if (responses.some(response => !response.ok)) {
        throw new Error('Unable to load hospital records.')
      }

      const [patientData, doctorData, appointmentData, billData] =
        await Promise.all(responses.map(response => response.json()))

      setPatients(Array.isArray(patientData) ? patientData : [])
      setDoctors(Array.isArray(doctorData) ? doctorData : [])
      setAppointments(Array.isArray(appointmentData) ? appointmentData : [])
      setBills(Array.isArray(billData) ? billData : [])
    } catch (err) {
      console.error(err)
      setError('Could not connect to hospital records. Please check whether the backend is running.')
    } finally {
      setDataLoading(false)
    }
  }

  useEffect(() => {
    loadHospitalData()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const getLocalDate = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const getPatientName = patient => {
    if (!patient) return 'Unknown patient'
    if (typeof patient === 'object') return patient.name || 'Unknown patient'
    return patients.find(item => item.id === patient)?.name || 'Unknown patient'
  }

  const getDoctorName = doctor => {
    if (!doctor) return 'Unknown doctor'
    if (typeof doctor === 'object') return doctor.name || 'Unknown doctor'
    return doctors.find(item => item.id === doctor)?.name || 'Unknown doctor'
  }

  const getTodayAppointments = () => {
    const today = getLocalDate()

    return appointments.filter(appointment =>
      String(appointment.appointmentDateTime || '').startsWith(today)
    )
  }

  const getPendingBills = () =>
    bills.filter(bill =>
      String(bill.paymentStatus || '').toUpperCase() === 'PENDING'
    )

  const getPaidBills = () =>
    bills.filter(bill =>
      String(bill.paymentStatus || '').toUpperCase() === 'PAID'
    )

  const getTotalRevenue = () =>
    bills.reduce((total, bill) => total + Number(bill.totalAmount || 0), 0)

  const getPendingAmount = () =>
    getPendingBills().reduce((total, bill) => total + Number(bill.totalAmount || 0), 0)

  const getPaidAmount = () =>
    getPaidBills().reduce((total, bill) => total + Number(bill.totalAmount || 0), 0)

  const formatCurrency = amount =>
    `₹${Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`

  const generateAnswer = question => {
    const text = question.toLowerCase().trim()

    if (text.includes('summary') || text.includes('overview') || text.includes('dashboard')) {
      return `HOSPITAL OVERVIEW

Registered patients: ${patients.length}
Registered doctors: ${doctors.length}
Total appointments: ${appointments.length}
Today's appointments: ${getTodayAppointments().length}
Generated bills: ${bills.length}

Total billing: ${formatCurrency(getTotalRevenue())}
Paid amount: ${formatCurrency(getPaidAmount())}
Pending amount: ${formatCurrency(getPendingAmount())}

Your hospital records are up to date.`
    }

    if (text.includes('patient')) {
      if (text.includes('list') || text.includes('show') || text.includes('name')) {
        if (!patients.length) return 'There are currently no registered patients.'

        return `REGISTERED PATIENTS (${patients.length})\n\n${patients
          .slice(0, 15)
          .map((patient, index) =>
            `${index + 1}. ${patient.name} — Age: ${patient.age}`
          )
          .join('\n')}`
      }

      return `Your hospital currently has ${patients.length} registered patient(s).`
    }

    if (text.includes('doctor')) {
      if (text.includes('list') || text.includes('show') || text.includes('name')) {
        if (!doctors.length) return 'There are currently no registered doctors.'

        return `REGISTERED DOCTORS (${doctors.length})\n\n${doctors
          .slice(0, 15)
          .map((doctor, index) =>
            `${index + 1}. ${doctor.name} — ${doctor.specialization || 'Specialization not specified'}`
          )
          .join('\n')}`
      }

      return `Your hospital currently has ${doctors.length} registered doctor(s).`
    }

    if (text.includes('appointment')) {
      const todayAppointments = getTodayAppointments()

      if (text.includes('today')) {
        if (!todayAppointments.length) {
          return 'There are no appointments scheduled for today.'
        }

        return `TODAY'S APPOINTMENTS (${todayAppointments.length})\n\n${todayAppointments
          .map((appointment, index) => {
            const time = appointment.appointmentDateTime
              ? new Date(appointment.appointmentDateTime).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : 'Time unavailable'

            return `${index + 1}. ${getPatientName(appointment.patient)} with ${getDoctorName(appointment.doctor)} at ${time} — ${appointment.status || 'Status unavailable'}`
          })
          .join('\n')}`
      }

      return `Total appointments: ${appointments.length}\nToday's appointments: ${todayAppointments.length}`
    }

    if (text.includes('pending') || text.includes('unpaid')) {
      return `PENDING BILLING SUMMARY

Pending bills: ${getPendingBills().length}
Pending amount: ${formatCurrency(getPendingAmount())}`
    }

    if (text.includes('paid')) {
      return `PAID BILLING SUMMARY

Paid bills: ${getPaidBills().length}
Paid amount: ${formatCurrency(getPaidAmount())}`
    }

    if (
      text.includes('revenue') ||
      text.includes('billing') ||
      text.includes('bill') ||
      text.includes('income')
    ) {
      return `HOSPITAL BILLING SUMMARY

Total bills: ${bills.length}
Total billing amount: ${formatCurrency(getTotalRevenue())}
Paid amount: ${formatCurrency(getPaidAmount())}
Pending amount: ${formatCurrency(getPendingAmount())}`
    }

    if (text.includes('refresh') || text.includes('update data')) {
      return 'Please use the refresh button in the assistant header to reload the latest hospital records.'
    }

    if (text.includes('help') || text.includes('what can you do')) {
      return `I can help you explore your hospital records.

• Patient registration details
• Doctor information
• Today's appointments
• Pending and paid bills
• Total hospital revenue
• Overall hospital summary

Choose a suggested question or type your own question.`
    }

    return 'I could not understand that question yet. Try asking about patients, doctors, appointments, billing, revenue or the hospital summary.'
  }

  const handleSend = question => {
    const trimmedQuestion = question.trim()

    if (!trimmedQuestion || loading) return

    setMessages(previous => [
      ...previous,
      { role: 'user', text: trimmedQuestion }
    ])

    setInput('')
    setLoading(true)

    setTimeout(() => {
      const answer = generateAnswer(trimmedQuestion)

      setMessages(previous => [
        ...previous,
        { role: 'assistant', text: answer }
      ])

      setLoading(false)
    }, 500)
  }

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        text: 'Chat cleared! How can I help you explore your hospital records?'
      }
    ])
  }

  const prompts = [
    'Give me the hospital summary',
    'How many patients are registered?',
    'Show all doctors',
    'Show today appointments',
    'Show pending bills',
    'What is the total revenue?'
  ]

  return (
    <>
      <button
        className="hms-ai-floating-button"
        onClick={() => setIsOpen(previous => !previous)}
        title="Open HMS AI Assistant"
        aria-label="Toggle HMS AI Assistant"
      >
        {isOpen ? '×' : '✦'}
        {!isOpen && <span>HMS AI</span>}
      </button>

      {isOpen && (
        <section className="hms-ai-window">
          <header className="hms-ai-header">
            <div className="hms-ai-heading">
              <div className="hms-ai-logo">✦</div>
              <div>
                <h3>HMS AI Assistant</h3>
                <p>Hospital Management Assistant</p>
              </div>
            </div>

            <div className="hms-ai-header-actions">
              <button
                onClick={loadHospitalData}
                title="Refresh hospital data"
                disabled={dataLoading}
              >
                {dataLoading ? '...' : '↻'}
              </button>

              <button onClick={clearChat} title="Clear chat">
                ⟳
              </button>

              <button onClick={() => setIsOpen(false)} title="Close assistant">
                ×
              </button>
            </div>
          </header>

          <div className="hms-ai-status">
            <span className="hms-ai-status-dot"></span>
            {dataLoading ? 'Loading hospital records...' : 'Hospital assistant ready'}
          </div>

          {error && <div className="hms-ai-error">{error}</div>}

          <div className="hms-ai-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`hms-ai-message ${
                  message.role === 'user'
                    ? 'hms-ai-user-message'
                    : 'hms-ai-bot-message'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="hms-ai-avatar">✦</div>
                )}

                <div className="hms-ai-message-content">
                  {message.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="hms-ai-message hms-ai-bot-message">
                <div className="hms-ai-avatar">✦</div>
                <div className="hms-ai-message-content">
                  <span className="hms-ai-typing">
                    <i></i><i></i><i></i>
                  </span>
                  Checking hospital records...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="hms-ai-prompt-area">
            <p>✦ Suggested questions</p>

            <div className="hms-ai-prompts">
              {prompts.map(prompt => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  disabled={loading}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form
            className="hms-ai-input-area"
            onSubmit={event => {
              event.preventDefault()
              handleSend(input)
            }}
          >
            <input
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder="Ask about hospital records..."
              aria-label="Ask HMS AI Assistant"
            />

            <button type="submit" disabled={!input.trim() || loading}>
              ➤
            </button>
          </form>

          <div className="hms-ai-disclaimer">
            Answers are based on your hospital records.
          </div>
        </section>
      )}
    </>
  )
}

export default HospitalAssistant

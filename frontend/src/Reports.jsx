
import { useMemo, useState } from 'react'

function escapeCSV(value) {
  const text = String(value ?? '')
  return `"${text.replace(/"/g, '""')}"`
}

function downloadCSV(filename, headers, rows) {
  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.map(escapeCSV).join(','))
  ].join('\n')

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

function ReportCard({ title, count, description, icon, onClick }) {
  return (
    <div className="card" style={{ padding: 22 }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span style={{ fontSize: 28 }}>{icon}</span>
        <span className="status-pill">AVAILABLE</span>
      </div>

      <h2 style={{ marginTop: 18 }}>{count}</h2>
      <h3>{title}</h3>
      <p>{description}</p>

      <button
        type="button"
        onClick={onClick}
        style={{ marginTop: 15 }}
      >
        ↓ Download CSV
      </button>
    </div>
  )
}

function Reports({ patients = [], doctors = [], appointments = [], bills = [] }) {
  const [search, setSearch] = useState('')
  const [reportType, setReportType] = useState('All')

  const totalRevenue = useMemo(
    () => bills.reduce((sum, bill) => sum + Number(bill.totalAmount || 0), 0),
    [bills]
  )

  const paidRevenue = useMemo(
    () => bills
      .filter(bill => String(bill.paymentStatus).toUpperCase() === 'PAID')
      .reduce((sum, bill) => sum + Number(bill.totalAmount || 0), 0),
    [bills]
  )

  const filteredBills = bills.filter(bill => {
    const patientName = bill.patient?.name || ''
    const query = search.toLowerCase()

    const matchesSearch =
      patientName.toLowerCase().includes(query) ||
      String(bill.id || '').includes(query) ||
      String(bill.paymentStatus || '').toLowerCase().includes(query)

    const matchesType =
      reportType === 'All' ||
      String(bill.paymentStatus || '').toUpperCase() === reportType.toUpperCase()

    return matchesSearch && matchesType
  })

  function exportPatients() {
    downloadCSV(
      'HMS_AI_Patient_Report.csv',
      ['Patient ID', 'Name', 'Age', 'Gender', 'Phone', 'Address'],
      patients.map(patient => [
        patient.id,
        patient.name,
        patient.age,
        patient.gender,
        patient.phone,
        patient.address
      ])
    )
  }

  function exportDoctors() {
    downloadCSV(
      'HMS_AI_Doctor_Report.csv',
      ['Doctor ID', 'Name', 'Specialization', 'Phone', 'Email', 'Experience'],
      doctors.map(doctor => [
        doctor.id,
        doctor.name,
        doctor.specialization,
        doctor.phone,
        doctor.email,
        doctor.experience
      ])
    )
  }

  function exportAppointments() {
    downloadCSV(
      'HMS_AI_Appointment_Report.csv',
      ['Appointment ID', 'Patient', 'Doctor', 'Date and Time', 'Status'],
      appointments.map(appointment => [
        appointment.id,
        appointment.patient?.name || 'N/A',
        appointment.doctor?.name || 'N/A',
        appointment.appointmentDateTime?.replace('T', ' ') || '',
        appointment.status
      ])
    )
  }

  function exportBills(records = bills) {
    downloadCSV(
      'HMS_AI_Billing_Report.csv',
      [
        'Bill ID',
        'Patient',
        'Consultation Fee',
        'Medicine Charges',
        'Total Amount',
        'Billing Date',
        'Payment Status'
      ],
      records.map(bill => [
        bill.id,
        bill.patient?.name || 'N/A',
        bill.consultationFee,
        bill.medicineCharges,
        bill.totalAmount,
        bill.billingDate,
        bill.paymentStatus
      ])
    )
  }

  function exportSummary() {
    downloadCSV(
      'HMS_AI_Hospital_Summary.csv',
      ['Metric', 'Value'],
      [
        ['Total Patients', patients.length],
        ['Total Doctors', doctors.length],
        ['Total Appointments', appointments.length],
        ['Total Bills', bills.length],
        ['Total Bill Amount', totalRevenue],
        ['Paid Amount', paidRevenue],
        ['Pending Amount', totalRevenue - paidRevenue]
      ]
    )
  }

  return (
    <div>
      <section className="welcome-panel">
        <div>
          <span className="welcome-label">HOSPITAL INTELLIGENCE</span>
          <h2>HMS AI Reports Center</h2>
          <p>
            Generate and download reports from your hospital management records.
          </p>
        </div>
        <div className="welcome-symbol">▤</div>
      </section>

      <div className="section-heading" style={{ marginTop: 25 }}>
        <div>
          <h2>Report Overview</h2>
          <p>Current database record counts</p>
        </div>
        <span className="status-pill">LIVE RECORDS</span>
      </div>

      <div className="cards">
        <div className="card stat-card">
          <span className="stat-label">PATIENTS</span>
          <h2>{patients.length}</h2>
          <p>Patient records</p>
        </div>

        <div className="card stat-card">
          <span className="stat-label">DOCTORS</span>
          <h2>{doctors.length}</h2>
          <p>Doctor records</p>
        </div>

        <div className="card stat-card">
          <span className="stat-label">APPOINTMENTS</span>
          <h2>{appointments.length}</h2>
          <p>Appointment records</p>
        </div>

        <div className="card stat-card">
          <span className="stat-label">BILLS</span>
          <h2>{bills.length}</h2>
          <p>Billing records</p>
        </div>
      </div>

      <div className="section-heading" style={{ marginTop: 30 }}>
        <div>
          <h2>Download Reports</h2>
          <p>Export your hospital data into CSV files</p>
        </div>
      </div>

      <div className="cards">
        <ReportCard
          title="Patient Report"
          count={patients.length}
          description="Download registered patient details."
          icon="♙"
          onClick={exportPatients}
        />

        <ReportCard
          title="Doctor Report"
          count={doctors.length}
          description="Download doctor and specialization details."
          icon="⚕"
          onClick={exportDoctors}
        />

        <ReportCard
          title="Appointment Report"
          count={appointments.length}
          description="Download appointment schedules and statuses."
          icon="▣"
          onClick={exportAppointments}
        />

        <ReportCard
          title="Billing Report"
          count={bills.length}
          description="Download payment and billing information."
          icon="₹"
          onClick={() => exportBills()}
        />
      </div>

      <section className="dashboard-panel" style={{ marginTop: 25 }}>
        <div className="panel-heading">
          <div>
            <h2>Hospital Financial Summary</h2>
            <p>Calculated from available billing records</p>
          </div>
          <button onClick={exportSummary}>
            ↓ Export Summary
          </button>
        </div>

        <div className="dashboard-grid">
          <div className="revenue-total">
            <span>Total Bill Amount</span>
            <h2>₹{totalRevenue.toFixed(2)}</h2>
          </div>

          <div className="revenue-total">
            <span>Paid Amount</span>
            <h2 style={{ color: '#10b981' }}>
              ₹{paidRevenue.toFixed(2)}
            </h2>
          </div>

          <div className="revenue-total">
            <span>Pending Amount</span>
            <h2 style={{ color: '#f59e0b' }}>
              ₹{(totalRevenue - paidRevenue).toFixed(2)}
            </h2>
          </div>
        </div>
      </section>

      <section className="table-section" style={{ marginTop: 25 }}>
        <div className="panel-heading">
          <div>
            <h2>Billing Report Preview</h2>
            <p>Search and filter your billing records</p>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          margin: '18px 0'
        }}>
          <input
            type="search"
            placeholder="Search patient, bill ID or status..."
            value={search}
            onChange={event => setSearch(event.target.value)}
            style={{ flex: 1, minWidth: 200 }}
          />

          <select
            value={reportType}
            onChange={event => setReportType(event.target.value)}
          >
            <option value="All">All Payments</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
          </select>

          <button onClick={() => exportBills(filteredBills)}>
            ↓ Export Filtered
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Bill ID</th>
                <th>Patient</th>
                <th>Total Amount</th>
                <th>Date</th>
                <th>Payment Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan="5">No matching billing records found.</td>
                </tr>
              ) : (
                filteredBills.map(bill => (
                  <tr key={bill.id}>
                    <td>{bill.id}</td>
                    <td>{bill.patient?.name || 'N/A'}</td>
                    <td>
                      ₹{Number(bill.totalAmount || 0).toFixed(2)}
                    </td>
                    <td>{bill.billingDate}</td>
                    <td>{bill.paymentStatus}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="billing-caption" style={{ marginTop: 20 }}>
        Reports contain administrative records from your HMS database.
        Handle exported patient information securely.
      </p>
    </div>
  )
}

export default Reports

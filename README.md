# Hospital Management System

A full-stack Hospital Management System built using **Java, Spring Boot, React, and MySQL**.

This application helps hospitals manage patients, doctors, appointments, billing, and staff accounts through role-based dashboards.

## Features

- Patient management (Create, View, Update, Delete)
- Doctor management
- Appointment scheduling and status management
- Billing and payment tracking
- Admin user management
- Role-based access control
- Secure login and logout
- Password change functionality
- Doctor-specific patient and appointment access
- Dashboard, analytics, and reports
- Hospital alerts and notifications

## Technology Stack

**Backend**
- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- Maven

**Frontend**
- React
- JavaScript
- HTML
- CSS
- Vite

**Database**
- MySQL

**Tools**
- VS Code
- Postman
- Git and GitHub

## User Roles

| Role | Access |
|---|---|
| Admin | Full system access and user management |
| Doctor | Access to assigned patients and appointments |
| Receptionist | Patient, doctor, appointment, and billing operations |

## Project Structure

```text
hospital-management/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/example/hospital_management/
│       └── resources/
│           └── application.properties
├── frontend/
│   └── src/
├── pom.xml
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/koushiksrinivasgadi4/hospital-management-system.git
cd hospital-management-system
```

### 2. Create the MySQL database

```sql
CREATE DATABASE hmsproject;
```

### 3. Configure the database password

The application reads the MySQL password from the `DB_PASSWORD` environment variable.

In PowerShell, set it before starting the backend:

```powershell
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
```

Do not commit your actual database password to GitHub.

### 4. Start the Spring Boot backend

From the project root:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend URL: `http://localhost:8080`

### 5. Start the React frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/patients` | Get patients |
| POST | `/api/patients` | Add patient |
| GET | `/api/doctors` | Get doctors |
| POST | `/api/doctors` | Add doctor |
| GET | `/api/appointments` | Get appointments |
| POST | `/api/appointments` | Book appointment |
| GET | `/api/billing` | Get billing records |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get logged-in user |
| POST | `/api/auth/logout` | User logout |

Access to endpoints depends on the logged-in user's role.

## Security

- Spring Security authentication
- Session-based login
- Role-based authorization
- Protected backend endpoints
- Doctor-specific data access
- Secure database password configuration

## Project Objective

The objective of this project is to develop a practical full-stack application while learning and applying Java backend development, REST APIs, Spring Boot, Spring Security, React, and MySQL.

## Developer

**Koushik Srinivas Gadi**

GitHub: https://github.com/koushiksrinivasgadi4

Project Repository: https://github.com/koushiksrinivasgadi4/hospital-management-system

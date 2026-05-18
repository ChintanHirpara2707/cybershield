# 🛡️ CyberShield — Network Vulnerability Tracker & Team Management Platform

![CyberShield Banner](https://img.shields.io/badge/CyberShield-Security%20Management-blue?style=for-the-badge&logo=shield)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-18+-blue?style=for-the-badge&logo=react)
![Python](https://img.shields.io/badge/Python-3.10+-yellow?style=for-the-badge&logo=python)
![SQLite](https://img.shields.io/badge/SQLite-Database-lightblue?style=for-the-badge&logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## 📌 About The Project

**CyberShield** is a full-stack cybersecurity management platform designed for security teams to track vulnerabilities, manage assets, assign remediation tasks, and generate audit reports — all in one place.

Think of it as **Jira for Cybersecurity Teams** — built with modern web technologies and real security concepts like JWT authentication, Role-Based Access Control (RBAC), AES encryption, and audit logging.

> 💡 Built as a portfolio project to demonstrate Full Stack + Cybersecurity skills.

---

## 🖥️ Live Demo

> 🔗 Coming Soon — Will be deployed on Railway (Backend) + Vercel (Frontend)

**Default Admin Login:**
```
Email:    admin@cybershield.com
Password: Admin@123
```

---

## ✨ Features

### 🔐 Authentication & Security
- JWT-based login & registration
- Role-Based Access Control — **Admin, Analyst, Viewer**
- Password hashing with **bcrypt**
- Protected routes on both frontend and backend

### 📦 7 Full CRUD Modules
| Module | Description |
|--------|-------------|
| 👤 Users | Manage team members and roles |
| 🖥️ Assets | Track servers, IPs, domains, devices |
| 🐛 Vulnerabilities | Log and monitor security vulnerabilities |
| 📋 Tasks | Assign remediation tasks to team members |
| 📁 Reports | Generate and manage security audit reports |
| 🔔 Alerts | Real-time alerts for critical vulnerabilities |
| 📝 Audit Logs | Append-only log of all system actions |

### 📊 Dashboard
- Stat cards: Total Assets, Open Vulns, Critical Issues, Open Tasks
- Charts: Vulnerabilities by severity, Assets by risk level
- Recent activity feed from audit logs

---

## 🧱 Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Python 3.10+ | Core language |
| FastAPI | REST API framework |
| SQLAlchemy | ORM (Object Relational Mapper) |
| SQLite | Database (file-based, no setup needed) |
| python-jose | JWT token generation & verification |
| passlib + bcrypt | Password hashing |
| Pydantic | Data validation & schemas |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| Vite | Build tool |
| Tailwind CSS | Styling |
| React Router DOM | Page routing |
| Axios | API calls |
| React Hook Form | Form handling & validation |
| Recharts | Dashboard charts |
| Lucide React | Icons |
| React Hot Toast | Notifications |

---

## 📁 Project Structure

```
cybershield/
│
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── database.py              # SQLite connection
│   ├── requirements.txt
│   ├── models/
│   │   ├── user.py
│   │   ├── asset.py
│   │   ├── vulnerability.py
│   │   ├── task.py
│   │   ├── report.py
│   │   ├── alert.py
│   │   └── audit_log.py
│   ├── schemas/
│   │   ├── user.py
│   │   ├── asset.py
│   │   ├── vulnerability.py
│   │   ├── task.py
│   │   ├── report.py
│   │   ├── alert.py
│   │   └── audit_log.py
│   ├── routers/
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── assets.py
│   │   ├── vulnerabilities.py
│   │   ├── tasks.py
│   │   ├── reports.py
│   │   ├── alerts.py
│   │   └── audit_logs.py
│   └── utils/
│       ├── auth.py              # JWT helpers
│       └── logger.py            # Audit log helper
│
└── frontend/
    └── src/
        ├── App.jsx
        ├── api/
        │   └── axios.js
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── Navbar.jsx
        │   ├── Layout.jsx
        │   ├── Table.jsx
        │   ├── Modal.jsx
        │   └── Badge.jsx
        └── pages/
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── Assets.jsx
            ├── Vulnerabilities.jsx
            ├── Tasks.jsx
            ├── Reports.jsx
            ├── Alerts.jsx
            ├── Users.jsx
            └── AuditLogs.jsx
```

---

## 🚀 Getting Started

### ✅ Prerequisites
- [Python 3.10+](https://python.org/downloads)
- [Node.js LTS](https://nodejs.org)
- [Git](https://git-scm.com)

---

### 📥 Installation

**1. Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/cybershield.git
cd cybershield
```

**2. Setup Backend**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```
> Backend running at: http://localhost:8000
> API Docs (Swagger): http://localhost:8000/docs

**3. Setup Frontend**
```bash
cd frontend
npm install
npm run dev
```
> Frontend running at: http://localhost:5173

---

### 🔑 Default Login
```
Email:    admin@cybershield.com
Password: Admin@123
```

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login & get token | Public |
| GET | `/auth/me` | Get current user | JWT |
| GET | `/assets` | List all assets | JWT |
| POST | `/assets` | Create asset | Admin/Analyst |
| GET | `/vulnerabilities` | List vulnerabilities | JWT |
| POST | `/vulnerabilities` | Create vulnerability | JWT |
| GET | `/tasks` | List all tasks | JWT |
| GET | `/tasks/my-tasks` | My assigned tasks | JWT |
| GET | `/reports` | List all reports | JWT |
| GET | `/alerts/unread` | Get unread alerts | JWT |
| GET | `/audit-logs` | View audit logs | Admin |

> 📖 Full API documentation available at `http://localhost:8000/docs` when running locally.

---

## 👥 Role Permissions

| Feature | Admin | Analyst | Viewer |
|---------|-------|---------|--------|
| View all modules | ✅ | ✅ | ✅ |
| Create / Edit Assets | ✅ | ✅ | ❌ |
| Create Vulnerabilities | ✅ | ✅ | ❌ |
| Assign Tasks | ✅ | ✅ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |
| View Audit Logs | ✅ | ❌ | ❌ |
| Delete any record | ✅ | ❌ | ❌ |

## 🔮 Future Improvements

- [ ] Switch SQLite → PostgreSQL for production
- [ ] Add Two-Factor Authentication (TOTP)
- [ ] Email notifications for critical alerts
- [ ] PDF export for security reports
- [ ] Docker + docker-compose setup
- [ ] Deploy on Railway + Vercel
- [ ] Dark / Light theme toggle
- [ ] HaveIBeenPwned API integration

---

## 🛡️ Security Concepts Used

- **JWT Authentication** — stateless token-based auth
- **bcrypt Password Hashing** — secure password storage
- **RBAC** — Role-Based Access Control (Admin/Analyst/Viewer)
- **Audit Logging** — append-only activity tracking
- **CORS Configuration** — controlled API access
- **Input Validation** — Pydantic schemas on all endpoints
- **CVE ID Tracking** — industry-standard vulnerability IDs

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@ChintanHirpara2707 ](https://github.com/ChintanHirpara2707 )


---

## ⭐ Show Your Support

If you found this project helpful, please give it a **⭐ star** on GitHub!

---

<p align="center">Built with ❤️ using FastAPI + React</p>

# 🩺 Wakeful — Real-Time API & Uptime Monitoring Dashboard

> Know the moment something breaks. Wakeful watches your APIs and websites around the clock, detects downtime before your users complain, and tells your team — instantly — across Discord, Slack, and Email.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://api-monitoring-dashboard-two.vercel.app/)
[![Backend API](https://img.shields.io/badge/Backend%20API-Render-46E3B7?logo=render)](https://wakeful-backend.onrender.com/api/health)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)
![Socket.io](https://img.shields.io/badge/Realtime-Socket.io-black?logo=socket.io)

**🔗 Live Demo:** [api-monitoring-dashboard-two.vercel.app](https://api-monitoring-dashboard-two.vercel.app/)
**🔗 Backend Health Check:** [wakeful-backend.onrender.com/api/health](https://wakeful-backend.onrender.com/api/health)
**Demo Login:** `name - demo / demo@wakeful.com` / `demo1234`

> ⚠️ **Note:** The backend runs on a free tier, so the first load may take 30-50 seconds while the server wakes up.

## 📸 Screenshots

### Dashboard
![Dashboard](dashboard.png)

### Incidents
![Incidents](incidents.png)
---

## 📖 Overview

**Wakeful** is a full-stack, real-time uptime and API health monitoring platform — built from scratch as a B.Tech IoT capstone project. Register any website or API endpoint, set a check interval, and Wakeful continuously pings it in the background, computes uptime statistics, detects downtime using a false-positive-resistant algorithm, and pushes live updates straight to your dashboard over WebSockets — no refresh needed.

When something goes down, your team knows within seconds via Discord, Slack, and Email alerts. When it recovers, you're notified again automatically.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔍 **Automated monitoring** | Register any website/API URL; Wakeful checks it on a schedule you choose (e.g. every 1m, 2m, 5m) |
| 🚦 **Smart downtime detection** | A service is only marked `DOWN` after **2 consecutive failed checks**, avoiding false alarms from a single network blip |
| 📡 **Live dashboard** | Updates in real time via **Socket.io** — status, response times, and incidents appear instantly, no polling or refresh |
| 🔔 **Multi-channel alerts** | Instant notifications to **Discord**, **Slack**, and **Email** the moment a service goes down — and again when it recovers |
| 📊 **Uptime analytics** | 24h / 7d / 30d uptime percentages and response-time history, calculated from real historical check data |
| 🤖 **AI incident summaries** | Plain-language, auto-generated summaries of what happened during an incident |
| 🌐 **Public status pages** | Shareable, no-login-required status pages for end users |
| 📜 **Incident history & timeline** | Full audit trail of every outage and recovery |
| 🔐 **Secure authentication** | JWT + bcrypt-based auth, plus Google Sign-In |
| 👥 **Team management** | Invite teammates to collaborate on monitors and incident response |
| 💳 **Billing-ready** | Billing routes/controller scaffolded for future plan-based subscriptions |

---

## 🖥️ Tech Stack

### Frontend
| Tech | Purpose |
|---|---|
| React (Vite) | UI framework + fast dev/build tooling |
| Tailwind CSS | Styling |
| Recharts | Uptime / response-time charts |
| Socket.io-client | Real-time dashboard updates |
| React Router | Client-side routing |

### Backend
| Tech | Purpose |
|---|---|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database & ODM |
| Socket.io | Real-time server → client push |
| JWT + bcrypt | Authentication & password hashing |
| node-cron | Scheduled health checks |
| Nodemailer | Email alerts |
| Discord / Slack Webhooks | Chat-based alerts |

### Deployment
| Service | Hosts |
|---|---|
| **Vercel** | Frontend |
| **Render** | Backend API |
| **MongoDB Atlas** | Database |

---

## 🏗️ Architecture

```
Client (React) ⇄ REST API (Express) ⇄ MongoDB Atlas
       ▲                  │
       │                  ▼
   Socket.io  ⇄   Scheduler (node-cron)
                          │
                          ▼
           Health Check Engine → Discord / Slack / Email
```

**Design decision — scheduler:** The original PRD specified BullMQ + Redis for job scheduling. This was intentionally simplified to **`node-cron`**, which keeps scheduling in-process and avoids requiring a separate managed Redis instance — a more reliable, zero-cost-infra choice for free-tier deployment and local development, while still meeting the functional requirement of automated, per-monitor scheduled checks.

**Downtime detection logic:** A monitor only flips to `DOWN` after **2 consecutive failed checks**. This debounce prevents a single transient network hiccup from triggering a false alert — the system waits for a confirmed pattern before notifying anyone.

---

## 📁 Project Structure

```
api-monitoring-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/                # DB connection, env config
│   │   ├── controllers/
│   │   │   ├── alertController.js
│   │   │   ├── authController.js
│   │   │   ├── billingController.js
│   │   │   ├── incidentController.js
│   │   │   ├── monitorController.js
│   │   │   ├── statusController.js
│   │   │   └── teamController.js
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── Alert.js
│   │   │   ├── Check.js           # individual health-check results
│   │   │   ├── Incident.js
│   │   │   ├── Monitor.js
│   │   │   ├── TeamMember.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── alertRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── billingRoutes.js
│   │   │   ├── incidentRoutes.js
│   │   │   ├── monitorRoutes.js
│   │   │   ├── statusRoutes.js
│   │   │   └── teamRoutes.js
│   │   ├── services/
│   │   │   ├── aiSummaryService.js  # AI-generated incident summaries
│   │   │   ├── alertService.js      # Discord/Slack/Email dispatch
│   │   │   ├── healthCheck.js       # core check-execution logic
│   │   │   ├── mailer.js
│   │   │   ├── scheduler.js         # node-cron job orchestration
│   │   │   └── socket.js            # Socket.io setup
│   │   ├── utils/
│   │   │   └── statusLogic.js       # up/down decision logic
│   │   └── app.js                   # Express app entrypoint
│   ├── tests/
│   │   └── statusLogic.test.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddMonitorForm.jsx
│   │   │   ├── GoogleSignInButton.jsx
│   │   │   ├── MonitorCard.jsx
│   │   │   ├── MonitorDetailModal.jsx
│   │   │   ├── MonitorsTable.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NotificationBell.jsx
│   │   │   ├── ResponseTimeChart.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusPulse.jsx
│   │   │   ├── StatusSummaryChart.jsx
│   │   │   └── UptimeOverviewChart.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # global auth state (login/signup/Google)
│   │   ├── pages/
│   │   │   ├── Alerts.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Incidents.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Monitors.jsx
│   │   │   ├── PublicStatus.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── StatusPages.jsx
│   │   │   └── Team.jsx
│   │   ├── services/                # API client (axios/fetch wrapper)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started (Local Setup)

### Prerequisites
- Node.js v18+
- A MongoDB Atlas connection string (or local MongoDB)
- (Optional) Discord/Slack webhook URLs, SMTP credentials for email alerts, Google OAuth Client ID

### 1. Clone the repository
```bash
git clone https://github.com/harshitarawat102006-debug/api-monitoring-dashboard.git
cd api-monitoring-dashboard
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `.env`:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
DISCORD_WEBHOOK_URL=your_discord_webhook   # optional
SLACK_WEBHOOK_URL=your_slack_webhook       # optional
SMTP_HOST=your_smtp_host                   # optional, for email alerts
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```
```bash
npm run dev
```
Backend runs on `http://localhost:5000`.

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
```
Fill in `.env`:
```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```
```bash
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## 🔌 API Overview

| Route prefix | Handles |
|---|---|
| `/api/auth` | Signup, login, Google Sign-In, JWT issuance |
| `/api/monitors` | CRUD for monitored URLs/APIs |
| `/api/incidents` | Incident history and timeline |
| `/api/alerts` | Alert configuration (Discord/Slack/Email) |
| `/api/status` | Public status page data |
| `/api/team` | Team member invites and management |
| `/api/billing` | Plan/subscription scaffolding |

Health check: `GET /api/health` → `{ status: "ok" }`

---

## 🧪 Testing

```bash
cd backend
npm test
```
Covers core `statusLogic.js` (up/down decision algorithm).

---

## 🗺️ Roadmap

- [ ] Billing/subscription plans (Stripe/Razorpay integration)
- [ ] Mobile push notifications
- [ ] Multi-region check locations
- [ ] SLA reporting & exportable reports
- [ ] Public API for third-party integrations

---

## 👩‍💻 Author

**Harshita Rawat**
B.Tech, Internet of Things (IoT), Madhav Institute of Technology & Science (MITS), Gwalior

---

## 📄 License

Built as an academic capstone project — not licensed for commercial/production use.

# Wakeful — API Monitoring Dashboard

A real-time uptime and API health monitoring platform. Wakeful automatically checks your APIs and websites on a schedule, detects downtime, sends instant alerts, and shows live status on a dashboard — all built from scratch as a capstone project.

**Live demo:** https://api-monitoring-dashboard-9siuaxucz-harshita-9528.vercel.app
**Backend API:** https://wakeful-backend.onrender.com/api/health

---

## What it does

- Register any website or API URL and Wakeful checks it automatically, on a schedule you choose
- Marks a service DOWN only after 2 consecutive failed checks (avoids false alarms from a single blip)
- Sends instant alerts to Discord, Slack, and Email the moment something goes down — and again when it recovers
- Live dashboard that updates in real time via WebSockets, no page refresh needed
- Uptime percentage (24h / 7d / 30d) and response-time history, calculated from real check data
- AI-generated plain-language incident summaries
- Public status page — no login required, shareable link
- Full incident history and timeline

## Tech stack

**Frontend:** React, Vite, Tailwind CSS, Recharts, Socket.io-client
**Backend:** Node.js, Express, MongoDB (Mongoose), JWT + bcrypt authentication, Socket.io
**Scheduling:** node-cron (chosen over BullMQ + Redis for reliable local/free-tier deployment without an extra managed Redis dependency)
**Alerts:** Discord & Slack webhooks, Nodemailer for email
**Deployment:** Backend on Render, Frontend on Vercel

## Project structure
api-monitoring-dashboard/
├── backend/ Express API, MongoDB models, scheduler, health check engine, alerting
└── frontend/ React dashboard, auth pages, charts, public status page

## Running locally

**Backend**
```bash
cd backend
npm install
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, etc.
npm run dev
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL to your backend URL
npm run dev
```

## Architecture notes

The PRD originally specified BullMQ + Redis for the job scheduler. This was intentionally simplified to `node-cron`, which keeps scheduling in-process and avoids requiring a separate Redis instance — a more reliable choice for free-tier deployment and local development, while still meeting the functional requirement of automated, per-monitor scheduled checks.

## Author

Harshita Rawat — B.Tech IoT, MITS Gwalior

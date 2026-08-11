# API Monitoring Dashboard — Backend (Phase 1: Foundation)

## What's included in this phase
- Project structure (config, models, controllers, routes, middleware, services)
- 5 Mongoose schemas: `User`, `Monitor`, `Check`, `Incident`, `Alert` (matches PRD Section 13)
- JWT + bcrypt authentication: signup, login, protected route (FR-01, FR-02, FR-03)
- Express app with security middleware (helmet, cors, rate-limiting) and Socket.io wired in

## Setup
```bash
cd backend
npm install
cp .env.example .env
# fill in MONGO_URI and JWT_SECRET in .env
npm run dev
```

## Test the auth endpoints
```bash
# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Harshita","email":"harshita@test.com","password":"test1234"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"harshita@test.com","password":"test1234"}'

# Protected route (replace TOKEN)
curl http://localhost:5000/api/auth/me -H "Authorization: Bearer TOKEN"
```

## Next phases
- **Phase 2 (Day 4-7):** Monitor CRUD, BullMQ+Redis scheduler, health check engine, alerting
- **Phase 3 (Day 8-11):** Socket.io live dashboard push, frontend graphs, incident timeline
- **Phase 4 (Day 12-13):** Claude API incident summaries, public status page, SEO/sitemap
- **Phase 5 (Day 14-15):** Testing, docs, deployment

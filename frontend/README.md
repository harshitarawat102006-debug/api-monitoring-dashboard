# Wakeful — API Monitoring Dashboard (Frontend, Phase 1 UI)

## What's included
- React + Vite + Tailwind, custom design system (see `tailwind.config.js`)
- Login / Signup pages, connected to backend JWT auth
- Dashboard with live monitor list, add/pause/delete monitor
- Signature "pulse" (heartbeat-line, under the Wakeful brand) status indicator component
- Route protection (redirects to /login if not authenticated)

## Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173 — make sure the backend is running on port 5000 first.

## Design tokens
- Background: deep navy (#0B1120), card surface (#131B2E)
- Signal colors: teal = up, amber = pending, rose = down
- Type: Space Grotesk (headings), Inter (body), JetBrains Mono (data/status)

## Next
- Live updates via Socket.io (Phase 3)
- Incident timeline + uptime charts (Phase 3)
- Public status page + SEO (Phase 4)

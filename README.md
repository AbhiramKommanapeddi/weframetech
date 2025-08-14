# WeFrameTech Multi-Tenant Event Booking (Payload CMS + React)

This repo contains a **fully working backend (Payload CMS)** and a **minimal React frontend** to demonstrate:
- Multi-tenant isolation
- Booking capacity + waitlist
- Promotion of oldest waitlisted on cancel
- Notifications on every status change
- Organizer dashboard API

## Quick Start

### 1) Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev   # first time to let Payload init DB
# In another terminal
npm run seed  # creates 2 tenants, users, and 2 events per tenant
```

Payload Admin UI is served under `/admin`. Auth uses the `users` collection.

**Demo users**
- Admin A: `adminA@example.com` / `password`
- Organizer A: `organizerA@tenantA.com` / `password`
- Attendee A1: `attendeeA1@tenantA.com` / `password`
(Equivalent users exist for Tenant B.)

### 2) Frontend
```bash
cd frontend
npm install
# Set VITE_API_URL if you run API on a different host/port; default http://localhost:5000
npm run dev
```

Open the app at http://localhost:5173 and login via the Login page.  
(Frontend calls Payload auth endpoint `/admin/login` directly.)

## Key Endpoints (Backend)
- `POST /api/book-event` `{ eventId }`
- `POST /api/cancel-booking` `{ bookingId }`
- `GET  /api/my-bookings`
- `GET  /api/my-notifications`
- `POST /api/notifications/:id/read`
- `GET  /api/dashboard` (Organizer/Admin only)

All endpoints enforce **tenant isolation** and role rules.

## Notes
- Collections are in `backend/src/schema/*`.
- Access control is in `backend/src/utils/access.ts`.
- Business logic for counts, logs, notifications is in `backend/src/utils/bookingUtils.ts`.
- Custom API routes live in `backend/src/routes/apiRoutes.ts`.
- The seed script sets up two tenants, organizer/attendees, and two events per tenant with different capacities.

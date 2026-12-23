# BusBook: bus ticketing app

**Live site:** https://busbook-zeta.vercel.app  
**Classic design:** https://busbook-classic.vercel.app

Click **Continue as guest** on the login page to try it.

Passengers search by route and date, pick seats on a visual seat map, book up to 6 at once, and cancel one seat or a whole booking. Admins create, reset and delete buses and see who is on board.

**Highlight:** two people can never buy the same seat, even if they click at the same moment. See [how atomic booking works](docs/ATOMIC_BOOKING.md).

## Stack

- **Frontend:** React 19, Vite, React Router, Axios, plain CSS (fonts: Marcellus, Hanken Grotesk)
- **Backend:** Node.js, Express 5, Mongoose, JWT, bcrypt
- **Database:** MongoDB (Atlas)

## Architecture

```
React app (Vercel)  --HTTPS + JWT-->  Express API (Vercel)  --->  MongoDB Atlas

Request: route -> auth -> validation -> controller -> model
Any error: one error handler -> { "error": { "message": "..." } }
```

| Data | Fields |
|---|---|
| User | name, email (unique), hashed password, role |
| Bus | bus number (unique), route, times, price, total seats |
| Booking | user, bus, seats. Unique index on (bus, seat) |

```
backend/src/     config, models, routes, controllers, middleware
backend/scripts/ seed.js (demo data)
frontend/src/    pages, components, api
frontend-classic/ the earlier dark design, kept for reference
scripts/         race-test.js
docs/            explanations
```

## Run it locally

You need Node 20.19 or newer and a MongoDB connection string (Atlas free tier or a local MongoDB).

```bash
# Terminal 1: backend
cd backend
npm install
cp .env.example .env     # then fill in MONGO_URI and JWT_SECRET
npm run seed             # demo logins and buses
npm run dev              # http://localhost:5001

# Terminal 2: frontend
cd frontend
npm install
npm run dev              # http://localhost:5173
```

## Demo logins

Created by `npm run seed`. The live site uses a private admin password.

| Role | Email | Password |
|---|---|---|
| Passenger | `user@demo.com` | `demo123` |
| Admin | `admin@demo.com` | `demo123` (or `SEED_ADMIN_PASSWORD` if set) |

## API routes

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | public | Health check |
| POST | `/api/auth/signup` | public | `{ name, email, password }` |
| POST | `/api/auth/login` | public | `{ email, password }`, returns a token |
| GET | `/api/buses` | public | Buses with seat availability |
| POST | `/api/buses` | admin | Create a bus |
| PUT | `/api/buses/reset/:id` | admin | Cancel all bookings on a bus |
| DELETE | `/api/buses/:id` | admin | Delete a bus and its bookings |
| POST | `/api/bookings` | logged in | `{ busId, seatNumbers }`, 409 if taken |
| GET | `/api/bookings/my` | logged in | My bookings |
| DELETE | `/api/bookings/:id/seat` | owner | `{ seatNumber }`, cancel one seat |
| DELETE | `/api/bookings/:id` | owner | Cancel the whole booking |
| GET | `/api/bookings/bus/:busId` | admin | Passengers on a bus |

## Deployment

See [docs/DEPLOY.md](docs/DEPLOY.md).

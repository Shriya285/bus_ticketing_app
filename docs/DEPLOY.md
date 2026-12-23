# Deploying

Three Vercel projects and one MongoDB Atlas database.

| Project | Folder | Address |
|---|---|---|
| busbook-api | `backend` | https://busbook-api.vercel.app |
| busbook | `frontend` | https://busbook-zeta.vercel.app |
| busbook-classic | `frontend-classic` | https://busbook-classic.vercel.app |

## Settings (stored in Vercel)
- **busbook-api:** `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN` (both frontend addresses, comma-separated, no trailing slash)
- **busbook, busbook-classic:** `VITE_API_URL` = `https://busbook-api.vercel.app/api`

In Atlas, Network Access must allow access from anywhere, because Vercel's addresses change. Use a long random database password.

## Publish a change
Run this inside the folder that changed:

```bash
vercel deploy --prod
```

A changed setting takes effect after the next deploy.

## Demo data
With the live settings in `backend/.env.production` (ignored by Git):

```bash
cd backend
node --env-file=.env.production scripts/seed.js
```

Run it again when the demo buses have departed: it moves their dates forward. `SEED_ADMIN_PASSWORD` sets a private admin password.

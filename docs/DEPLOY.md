# Deploying

Order: database, backend, frontend, then connect them. Commit and push your code first.

## 1. MongoDB Atlas
1. Change the database password if it was ever committed.
2. Create a database user with read/write access and a long random password.
3. Network Access: allow Render's outbound IP ranges for your region (shown in the Render dashboard). `0.0.0.0/0` is simpler but lets anyone try to connect.
4. Copy the connection string and add a new database name, e.g. `.../busbook`. A new database avoids old duplicate seats blocking the unique index.

## 2. Backend on Render
1. New > Web Service, and connect the GitHub repo.
2. Root Directory `backend`, Build Command `npm ci`, Start Command `npm start`, Health Check Path `/health`.
3. Environment variables:
   - `MONGO_URI`: the Atlas string
   - `JWT_SECRET`: a long random string
   - `CORS_ORIGIN`: your Vercel address (fill in after step 3)
4. Deploy, then open `https://<your-service>.onrender.com/health`.

On the free plan the service sleeps when idle, so the first request can be slow.

## 3. Frontend on Vercel
1. Add New > Project, and import the repo.
2. Root Directory `frontend` (Vite is detected).
3. Environment variable `VITE_API_URL` = `https://<your-service>.onrender.com/api`
4. Deploy. `vercel.json` makes page refreshes work on routes like `/my-bookings`.

## 4. Connect and seed
1. In Render, set `CORS_ORIGIN` to the Vercel address, with no trailing slash, and redeploy.
2. Add demo data from your computer: put the Atlas `MONGO_URI` in `backend/.env` and run `npm run seed`. Set `SEED_ADMIN_PASSWORD` first if the demo admin should not be public.
3. Log in on the live site and book a seat.

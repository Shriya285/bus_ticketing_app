# Change log with interview points

## Step 1: Race test (before the fix)

**Changed:** added `scripts/race-test.js`. It creates 20 users and has them all request the same seat at once.

**Result on the original code** (same in all 3 runs):

```
Status codes: { '201': 18, '400': 2 }
Succeeded: 18   Rejected with 409: 0
FAIL: the seat should be sold exactly once
```

**Interview points**
- "I reproduced the bug before fixing it: 18 of 20 users bought the same seat."
- The cause is *check-then-act*: read the seat, decide it is free, then write. Other requests run in the gaps.
- Node runs one piece of JavaScript at a time, but every `await` on the database lets another request run. Single-threaded does not mean race-free.

## Step 2: Atomic seat booking

**Changed**
- `models/booking.js`: unique index on `{ busId, seats }`.
- `controllers/booking.controller.js`: removed the "is it free?" check. One `Booking.create`, and a duplicate-key error (11000) becomes **409**.
- `models/bus.js`: removed per-seat `status`. Availability is worked out from bookings.
- `server.js`: waits for the index to exist before accepting requests.
- The API now takes `seatNumbers: [..]` (1 to 6 seats) instead of one `seatNumber`.

**Result** (3 runs): `Succeeded: 1   Rejected with 409: 19   PASS`

**Interview points**
- "I let the database enforce the rule, because it is the one place every request and every server goes through."
- A multikey index creates one index entry per array element, so uniqueness applies to each seat.
- Writing one document is atomic in MongoDB, so multi-seat booking is all-or-nothing without a transaction.
- The index does not catch a repeat *inside* one document, so validation does.
- One source of truth: no second copy of seat status that could disagree.

## Step 3: Cancel, validation, errors, config

**Changed**
- Fixed a bug where `cancelSeat` could free **someone else's seat** (it never checked the seat was in your booking).
- Ownership is now part of the delete/update query itself.
- Passenger list (`GET /bookings/bus/:busId`) is now admin-only.
- Validation on every route (`middleware/validate.js`), one error handler, errors shaped `{ "error": { "message" } }`.
- Departed buses cannot be booked. Duplicate signup and bus number return 409.
- Settings come from `.env` (checked at startup); added `.env.example`, `scripts/seed.js`.
- Removed `test-atlas.js`, which had the database password in it.

**Checked:** 29 API behaviour checks passed, including cancelling both seats of a booking at the same moment.

**Interview points**
- Authentication is "who are you" (401). Authorization is "may you do this" (403).
- Checking a token is not enough: you must also check the *object* belongs to that user.
- Type checks block NoSQL injection such as `{ "email": { "$ne": null } }`.
- Express 5 forwards errors from async handlers, so controllers need no try/catch boilerplate.
- 500 errors are logged but their details are never sent to the client.
- A leaked secret must be rotated; deleting the file leaves it in git history.

## Step 4: Seat map and UI

**Changed**
- One `SeatMap` component for passengers (select up to 6) and admin (read-only). Replaces three seat components.
- One `ConfirmModal` replaces three popups and `window.confirm`.
- Inline styles moved into `index.css`; `alert()` replaced by inline messages; phone layout.
- After a 409 the app shows the message and reloads the seats.
- API address comes from `VITE_API_URL`. An expired login returns you to the login page.

**Checked:** lint and build pass; booking, cancelling and the admin view clicked through in headless Chrome at desktop and 375px widths.

**Interview points**
- The seat map is only a convenience. It can be out of date, so the server still enforces every rule.
- "I removed duplicate components so there is one place to change the seat layout."
- Protected routes in React only hide pages. Real security is the API's auth checks.

## Step 5: Docs and deploy setup

**Changed:** `README.md`, `docs/ATOMIC_BOOKING.md`, `docs/DEPLOY.md`, `frontend/vercel.json`. Nothing has been deployed.

**Interview points**
- Config lives in environment variables, so the same code runs locally and in production.
- CORS limits which websites a browser may call the API from. It is not authentication.

## Step 6: Booking-platform redesign

**Changed (frontend and demo data only)**
- Theme: dark slate (#182022, #243437, #232e31), coral (#ff6b57) for booking buttons, teal (#2dd4bf) for selections and highlights.
- Seats drawn in CSS with backrest and armrests, inside a bus outline; booking card with trip timeline, removable seat chips and fare breakdown.
- Departure-time filters (morning to night) and window-seat counts, both worked out in the browser.
- Search by From, To and date, a swap button, and sorting by earliest, cheapest or fastest.
- Popular routes cards, a "How it works" strip, a footer and a bus illustration drawn in SVG.
- Bus results with a departure-to-arrival timeline; seat picker with a driver marker and fare summary.
- My bookings shown as tickets, split into Upcoming and Past.
- Admin totals: buses, seats booked and booked fare value.
- Five demo buses with realistic departure times.

**Checked:** lint, build, the race test and the 29 API checks pass; screens clicked through at desktop and 375px.

**Interview points**
- "Search and sort run in the browser because the list is small. With thousands of trips I would move them to the API with query parameters, indexes and pagination."
- The popular routes are computed from real buses; nothing on the page is made-up data.
- No UI library: plain CSS variables hold the palette, so a colour changes in one place.
- Reusable pieces (`Journey`, `SeatMap`, `ConfirmModal`) are shared across pages.

## Step 7: Luxury redesign

**Changed (frontend only)**
- New main design in `frontend/`: stone, ink and one bordeaux accent, with Marcellus headings and Hanken Grotesk text.
- Timetable-style departures, leather-look seats, boarding-pass tickets with trip duration, and a fixed Book bar on phones.
- Only one seat map opens at a time.
- The dark version from Step 6 is kept in `frontend-classic/`.
- In development, Vite forwards `/api` to the backend.

**Checked:** lint and build; search, booking, both kinds of cancelling and admin clicked through; no sideways scrolling at 375px.

**Interview points**
- "I redesigned the whole UI without touching the backend, because the two only share the API."
- One accent colour is used for booking, selected seats and active links, so the eye goes to what matters.
- Motion turns off for people who have reduced motion set.

## Step 8: Live deployment

**Changed**
- Backend runs on Vercel as a serverless function (`backend/api/index.js`), in Mumbai beside the Atlas database.
- Settings are stored in Vercel, not in the code. `.vercelignore` keeps `.env` files from being uploaded.
- Both designs call the same live API.

**Checked on the live site:** race test gave 1 success and 19 rejections; signup, booking and cancelling work on both designs.

**Interview points**
- "On serverless, several copies of my backend can run at once. An in-memory lock would fail there, but the database index still works."
- The database connection is opened once and reused by later requests.
- Moving the function from the US to Mumbai cut the bus list from about 0.72s to 0.35s, because it now sits next to the database.

## Step 9: Guest access

**Changed**
- The login page has a **Continue as guest** button, so visitors can try the app without an account.
- The email and password boxes also show the demo login as a hint.

**Interview points**
- "The guest button uses the normal login route with a shared passenger account. I didn't add a way around authentication."
- The demo password is visible in the browser on purpose. It only has passenger access, and the live admin password is different.
- Trade-off: guests share one account, so they can see and cancel each other's bookings.

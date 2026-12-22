# Atomic seat booking

## The problem

The original code did this:

```js
const seat = bus.seats.find(s => s.seatNumber === seatNumber);
if (seat.status === "BOOKED") {                 // 1. check
  return res.status(400).json({ message: "Seat already booked" });
}
seat.status = "BOOKED";
await bus.save();                               // 2. save
// ...then create or update the Booking        // 3. record who bought it
```

Checking and saving are separate steps. Two users, Asha and Ben, both want seat 5:

| Time | Asha's request | Ben's request | Seat 5 in the database |
|---|---|---|---|
| 1 | reads the bus: seat 5 is AVAILABLE | | AVAILABLE |
| 2 | | reads the bus: seat 5 is AVAILABLE | AVAILABLE |
| 3 | passes the check | | AVAILABLE |
| 4 | | **passes the check too (this is where it goes wrong)** | AVAILABLE |
| 5 | saves seat 5 as BOOKED | | BOOKED |
| 6 | | saves seat 5 as BOOKED, with no error | BOOKED |
| 7 | creates a booking for seat 5 | creates a booking for seat 5 | sold twice |

Ben decided using information that was already out of date. This is called a **race condition** (here: *check-then-act*).

## The fix

One booking is one document, and the database has a unique index:

```js
// backend/src/models/booking.js
bookingSchema.index({ busId: 1, seats: 1 }, { unique: true });
```

The controller does not check whether the seat is free. It just inserts:

```js
// backend/src/controllers/booking.controller.js
try {
  const booking = await Booking.create({ userId: req.user.userId, busId, seats: seatNumbers });
  res.status(201).json(booking);
} catch (err) {
  if (err.code === DUPLICATE_KEY) {   // 11000
    throw new HttpError(409, "Sorry, a seat you chose just got booked. Please pick another.");
  }
  throw err;
}
```

### Why it works

- `seats` is an array, so MongoDB stores **one index entry per seat**: `(bus A, 5)`, `(bus A, 6)`, and so on.
- "Unique" means two documents can never own the same entry.
- The database checks and writes as **one step**. There is no gap for another request.
- **All or nothing:** a single-document write is atomic. If you ask for seats 5 and 6 and 6 is taken, nothing is saved, so no transaction is needed.
- There is no travel date in the index because each Bus document is already one dated trip.

### Details that matter

- A unique index does **not** reject a repeat inside one document (`[5, 5]`), so validation does.
- Seat status is no longer stored on the bus. A seat is booked if a booking lists it. Cancelling removes the seat from the booking, which frees it immediately.
- `server.js` waits for `Booking.init()`, so the index exists before the first request.
- If old data already contains duplicate seats, the index cannot be built and the server refuses to start. Clean the data first, or use a new database.

## Alternatives considered

| Option | Why not |
|---|---|
| Check, then save | This is the bug. Another request can run between the two steps. |
| Lock inside the app (a JavaScript mutex) | Only protects one server process. Two servers each have their own lock. |
| Redis lock | Works across servers, but adds a service to run, plus lock expiry and failure cases, to do what one index already does. |
| Optimistic locking (version field on the bus) | Correct, but two people booking *different* seats would conflict and need retries. |
| One document per seat, inside a transaction | Also correct. More code, and transactions need a replica set. |

## Race test results

`scripts/race-test.js` sends 20 requests from 20 users for the same seat at once.

**Before the fix** (3 runs, same result):

```
Status codes: { '201': 18, '400': 2 }
Succeeded: 18   Rejected with 409: 0
FAIL: the seat should be sold exactly once
```

**After the fix** (3 runs, same result):

```
Status codes: { '201': 1, '409': 19 }
Succeeded: 1   Rejected with 409: 19
PASS
```

Run it yourself, with the backend running against a test database (it creates test users and books a real seat):

```bash
node scripts/race-test.js
```

These runs used a temporary local MongoDB.

## Likely interview questions

**Why not just check before saving?**
The check is out of date the moment another request writes. The rule has to be enforced by the same operation that writes.

**Node is single-threaded. How can there be a race?**
Each `await` pauses one request and lets another run, so their database steps interleave.

**What if the server crashes mid-booking?**
The booking is one document write, so it is either fully saved or not saved. If it saved but the reply was lost, a retry gets 409 and the seat shows under My Bookings. An idempotency key would make retries cleaner.

**How would this scale to many servers?**
The servers keep no booking state, and the rule lives in the database, so adding servers is safe. If the database were sharded, `busId` would be the shard key, because a unique index must start with it.

**Why 409 and not 400?**
The request was valid. It conflicts with the current state of the data.

**What is the downside of your design?**
Listing buses reads bookings to work out availability. With a lot of data I would query only upcoming buses, or paginate.

**What would you add for real payments?**
A temporary hold: create the booking as `HELD` with an expiry, then confirm it after payment.

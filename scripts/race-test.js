// Fires many booking requests for the SAME seat at the same moment.
// Correct result: exactly 1 succeeds, all the others get HTTP 409.
//
// Usage (backend must be running):  node scripts/race-test.js
// It creates throwaway users and books one real seat, so use a local/test database.

const API = process.env.API_URL || "http://localhost:5001/api";
const REQUESTS = 20;

async function call(path, { token, body } = {}) {
  const res = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

// Each request comes from a different user, like 20 real people.
async function createUser(i) {
  const email = `race-${Date.now()}-${i}@test.com`;
  const password = "racetest123";
  await call("/auth/signup", { body: { name: `Racer ${i}`, email, password } });
  const login = await call("/auth/login", { body: { email, password } });
  return login.data.token;
}

async function main() {
  const tokens = await Promise.all(
    Array.from({ length: REQUESTS }, (_, i) => createUser(i))
  );

  const { data: buses } = await call("/buses");
  const bus = buses.find(
    (b) =>
      new Date(b.startDateTime) > new Date() &&
      b.seats.some((s) => s.status === "AVAILABLE")
  );
  if (!bus) throw new Error("Need an upcoming bus with a free seat");
  const seatNumber = bus.seats.find((s) => s.status === "AVAILABLE").seatNumber;

  console.log(`Sending ${REQUESTS} requests for seat ${seatNumber} on ${bus.busNumber}...`);

  // Promise.all starts every request without waiting for the previous one.
  const results = await Promise.all(
    tokens.map((token) =>
      call("/bookings", { token, body: { busId: bus._id, seatNumbers: [seatNumber], seatNumber } })
    )
  );

  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  const succeeded = counts[201] || 0;
  const conflicts = counts[409] || 0;
  console.log("Status codes:", counts);
  console.log(`Succeeded: ${succeeded}   Rejected with 409: ${conflicts}`);

  const passed = succeeded === 1 && conflicts === REQUESTS - 1;
  console.log(passed ? "PASS" : "FAIL: the seat should be sold exactly once");
  process.exit(passed ? 0 : 1);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

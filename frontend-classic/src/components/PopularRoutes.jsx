import { formatPrice } from "../utils";

// Built from the buses that actually exist: one card per route, with its lowest fare.
export default function PopularRoutes({ buses, onPick }) {
  const routes = new Map();
  for (const { source, destination, price } of buses) {
    const key = `${source}-${destination}`;
    const route = routes.get(key) || { key, source, destination, price, count: 0 };
    route.price = Math.min(route.price, price);
    route.count += 1;
    routes.set(key, route);
  }
  if (!routes.size) return null;

  return (
    <section>
      <h2>Popular routes</h2>
      <div className="routes">
        {[...routes.values()].slice(0, 4).map((r) => (
          <button key={r.key} className="route" onClick={() => onPick(r.source, r.destination)}>
            <strong>{r.source} <span className="arrow">→</span> {r.destination}</strong>
            <span className="muted">{r.count} {r.count === 1 ? "bus" : "buses"}</span>
            <span className="from">from {formatPrice(r.price)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

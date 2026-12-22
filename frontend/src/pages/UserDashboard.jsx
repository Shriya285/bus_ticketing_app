import { useCallback, useEffect, useState } from "react";
import API from "../api/api";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import BusCard from "../components/BusCard";
import PopularRoutes from "../components/PopularRoutes";
import HowItWorks from "../components/HowItWorks";
import Footer from "../components/Footer";
import { dateKey, errorMessage } from "../utils";

const SORTS = {
  departure: { label: "Earliest", compare: (a, b) => new Date(a.startDateTime) - new Date(b.startDateTime) },
  price: { label: "Cheapest", compare: (a, b) => a.price - b.price },
  duration: {
    label: "Fastest",
    compare: (a, b) =>
      new Date(a.endDateTime) - new Date(a.startDateTime) - (new Date(b.endDateTime) - new Date(b.startDateTime)),
  },
};

const TIMES = {
  Any: () => true,
  Morning: (hour) => hour >= 5 && hour < 12,
  Afternoon: (hour) => hour >= 12 && hour < 17,
  Evening: (hour) => hour >= 17 && hour < 21,
  Night: (hour) => hour >= 21 || hour < 5,
};

// One city list for both boxes, so that "swap" always works.
const unique = (values) => [...new Set(values)].sort();

export default function UserDashboard() {
  const [buses, setBuses] = useState(null); // null means still loading
  const [error, setError] = useState("");
  const [search, setSearch] = useState({ from: "", to: "", date: "" });
  const [sort, setSort] = useState("departure");
  const [time, setTime] = useState("Any");
  const [openId, setOpenId] = useState(null); // only one seat map open at a time

  const load = useCallback(
    () =>
      API.get("/buses")
        .then((res) => {
          setBuses(res.data);
          setError("");
        })
        .catch((err) => setError(errorMessage(err))),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  // Searching and sorting happen in the browser: the list is small.
  const upcoming = (buses || []).filter((b) => new Date(b.startDateTime) > new Date());
  const cities = unique(upcoming.flatMap((b) => [b.source, b.destination]));
  const results = upcoming
    .filter(
      (b) =>
        (!search.from || b.source === search.from) &&
        (!search.to || b.destination === search.to) &&
        (!search.date || dateKey(b.startDateTime) === search.date) &&
        TIMES[time](new Date(b.startDateTime).getHours())
    )
    .sort(SORTS[sort].compare);

  return (
    <>
      <Navbar overlay />
      <section className="hero">
        <div className="container">
          <h1>Where are you headed, {localStorage.getItem("name")?.split(" ")[0]}?</h1>
          <p>Compare departures and choose the exact seat you want.</p>
        </div>
      </section>
      <div className="container search-dock">
        <SearchBar cities={cities} search={search} onChange={setSearch} />
      </div>

      <main className="container">
        <PopularRoutes buses={upcoming}
          onPick={(from, to) => setSearch({ from, to, date: "" })} />

        <div className="row between">
          <h2>{buses ? `${results.length} ${results.length === 1 ? "departure" : "departures"}` : "Departures"}</h2>
          <div className="tabs" aria-label="Sort by">
            {Object.entries(SORTS).map(([key, { label }]) => (
              <button key={key} className={sort === key ? "active" : ""} aria-pressed={sort === key}
                onClick={() => setSort(key)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="filters" aria-label="Departure time">
          <span className="muted">Departure</span>
          {Object.keys(TIMES).map((name) => (
            <button key={name} className={time === name ? "active" : ""} aria-pressed={time === name}
              onClick={() => setTime(name)}>
              {name}
            </button>
          ))}
        </div>

        {error && <p className="message error">{error}</p>}
        {!buses && !error && <p className="empty">Loading buses…</p>}
        {buses && results.length === 0 && (
          <p className="empty">No buses match this search. Try another date, route or time.</p>
        )}
        <div className="departures">
          {results.map((bus) => (
            <BusCard key={bus._id} bus={bus} onChange={load} open={openId === bus._id}
              onToggle={() => setOpenId(openId === bus._id ? null : bus._id)} />
          ))}
        </div>
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
